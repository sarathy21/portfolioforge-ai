import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { getMigrationDbPool, withTransaction } from '../src/lib/server/db/client';

function sha256(content: string): string {
  return crypto.createHash('sha256').update(content, 'utf-8').digest('hex');
}

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx === -1) return undefined;
  return process.argv[idx + 1];
}

async function main() {
  const ownerUserId = getArg('--owner-user-id');
  const backupDir = getArg('--backup-dir');

  if (!ownerUserId || !backupDir) {
    console.error('Usage: tsx scripts/migrate-s3-to-neon.ts --owner-user-id <uuid> --backup-dir <path>');
    process.exit(1);
  }

  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(ownerUserId)) {
    console.error('Invalid --owner-user-id: must be a valid UUID.');
    process.exit(1);
  }

  const manifestPath = path.join(backupDir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    console.error(`Backup manifest not found at ${manifestPath}`);
    process.exit(1);
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));

  const readBackupArray = (filename: string, s3Key: string): any[] => {
    const p = path.join(backupDir, filename);
    const meta = manifest.jsonFiles?.[s3Key];
    if (meta?.present) {
      if (!fs.existsSync(p)) {
        throw new Error(`Missing backup file ${filename} listed in manifest.json`);
      }
      const raw = fs.readFileSync(p, 'utf-8');
      const actualHash = sha256(raw);
      if (meta.sha256 && actualHash !== meta.sha256) {
        throw new Error(`Checksum mismatch for ${filename}: expected ${meta.sha256}, got ${actualHash}`);
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
    return [];
  };

  const resumes = readBackupArray('resumes.json', 'resumes/_data/resumes.json');
  const portfolios = readBackupArray('portfolios.json', 'resumes/_data/portfolios.json');
  const events = readBackupArray('events.json', 'resumes/_data/events.json');

  const pool = getMigrationDbPool();

  // Verify owner exists in neon_auth.user
  const userCheck = await pool.query<{ id: string; email: string; name: string | null }>(
    'SELECT id, email, name FROM neon_auth."user" WHERE id = $1',
    [ownerUserId]
  );
  if (userCheck.rows.length === 0) {
    console.error(`Owner UUID ${ownerUserId} does not exist in neon_auth.user.`);
    await pool.end();
    process.exit(1);
  }
  const owner = userCheck.rows[0];

  const report = await withTransaction(async (client) => {
    // 1. Upsert owner profile
    await client.query(
      `INSERT INTO profiles (id, full_name, email, username)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO UPDATE SET
         full_name = COALESCE(profiles.full_name, EXCLUDED.full_name),
         email = COALESCE(profiles.email, EXCLUDED.email),
         updated_at = now()`,
      [owner.id, owner.name || 'PortfolioForge User', owner.email, null]
    );

    // 2. Import resumes (idempotent by id)
    let resumesInserted = 0;
    for (const r of resumes) {
      const res = await client.query(
        `INSERT INTO resumes (
           id, user_id, s3_key, original_filename, file_size, mime_type,
           status, extracted_text, analysis, created_at, updated_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10, $11)
         ON CONFLICT (id) DO NOTHING`,
        [
          r.id,
          owner.id,
          r.s3_key,
          r.original_filename,
          r.file_size,
          r.mime_type || 'application/pdf',
          r.status,
          r.extracted_text ?? null,
          r.analysis ? JSON.stringify(r.analysis) : null,
          r.created_at || new Date().toISOString(),
          r.updated_at || new Date().toISOString(),
        ]
      );
      resumesInserted += res.rowCount || 0;
    }

    // 3. Import portfolios (idempotent by id; ALL portfolios forced private: is_published = FALSE)
    let portfoliosInserted = 0;
    for (const p of portfolios) {
      const res = await client.query(
        `INSERT INTO portfolios (
           id, user_id, resume_id, slug, template, content, is_published, created_at, updated_at
         )
         VALUES ($1, $2, $3, $4, $5, $6::jsonb, FALSE, $7, $8)
         ON CONFLICT (id) DO NOTHING`,
        [
          p.id,
          owner.id,
          p.resume_id || null,
          p.slug,
          p.template,
          JSON.stringify(p.content),
          p.created_at || new Date().toISOString(),
          p.updated_at || new Date().toISOString(),
        ]
      );
      portfoliosInserted += res.rowCount || 0;
    }

    // 4. Import analytics events (idempotent by id)
    let eventsInserted = 0;
    for (const e of events) {
      const res = await client.query(
        `INSERT INTO portfolio_events (
           id, portfolio_id, event_type, visitor_id, session_id, path, referrer, device_type, metadata, created_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
         ON CONFLICT (id) DO NOTHING`,
        [
          e.id,
          e.portfolio_id,
          e.event_type,
          e.visitor_id,
          e.session_id,
          e.path ?? null,
          e.referrer ?? null,
          e.device_type ?? null,
          JSON.stringify(e.metadata || {}),
          e.created_at || new Date().toISOString(),
        ]
      );
      eventsInserted += res.rowCount || 0;
    }

    const counts = await client.query<{
      resumes: string;
      portfolios: string;
      published_portfolios: string;
      events: string;
    }>(
      `SELECT
         (SELECT count(*) FROM resumes WHERE user_id = $1) AS resumes,
         (SELECT count(*) FROM portfolios WHERE user_id = $1) AS portfolios,
         (SELECT count(*) FROM portfolios WHERE user_id = $1 AND is_published = TRUE) AS published_portfolios,
         (SELECT count(*) FROM portfolio_events pe JOIN portfolios p ON p.id = pe.portfolio_id WHERE p.user_id = $1) AS events`,
      [owner.id]
    );

    return {
      sourceCounts: { resumes: resumes.length, portfolios: portfolios.length, events: events.length },
      inserted: { resumes: resumesInserted, portfolios: portfoliosInserted, events: eventsInserted },
      postMigrationCounts: counts.rows[0],
    };
  }, pool);

  console.log('Migration Report:', JSON.stringify(report, null, 2));
  await pool.end();
}

main().catch((err) => {
  console.error('Migration failed (rolled back):', err.message);
  process.exit(1);
});
