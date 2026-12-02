import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { GetObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getBucketName, getS3Client } from '../src/lib/server/services/s3.service';

function sha256(content: string): string {
  return crypto.createHash('sha256').update(content, 'utf-8').digest('hex');
}

async function readS3Json(key: string): Promise<{ raw: string; data: any } | null> {
  try {
    const res = await getS3Client().send(
      new GetObjectCommand({ Bucket: getBucketName(), Key: key })
    );
    if (!res.Body) return null;
    const raw = await res.Body.transformToString('utf-8');
    return { raw, data: JSON.parse(raw) };
  } catch (err: any) {
    if (err?.name === 'NoSuchKey' || err?.$metadata?.httpStatusCode === 404) {
      return null;
    }
    throw err;
  }
}

async function main() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.resolve(process.cwd(), 'backups', `s3-backup-${timestamp}`);
  fs.mkdirSync(backupDir, { recursive: true });

  const jsonKeys = [
    'resumes/_data/profile.json',
    'resumes/_data/resumes.json',
    'resumes/_data/portfolios.json',
    'resumes/_data/events.json',
  ];

  const manifest: any = {
    createdAt: new Date().toISOString(),
    bucket: getBucketName(),
    region: process.env.AWS_REGION,
    jsonFiles: {},
    pdfObjects: [],
    counts: {
      resumes: 0,
      portfolios: 0,
      events: 0,
    },
  };

  let resumes: any[] = [];
  let portfolios: any[] = [];
  let events: any[] = [];

  for (const key of jsonKeys) {
    const result = await readS3Json(key);
    const filename = path.basename(key);
    if (!result) {
      manifest.jsonFiles[key] = { present: false };
      continue;
    }

    fs.writeFileSync(path.join(backupDir, filename), result.raw, 'utf-8');
    manifest.jsonFiles[key] = {
      present: true,
      bytes: Buffer.byteLength(result.raw, 'utf-8'),
      sha256: sha256(result.raw),
    };

    if (filename === 'resumes.json' && Array.isArray(result.data)) resumes = result.data;
    if (filename === 'portfolios.json' && Array.isArray(result.data)) portfolios = result.data;
    if (filename === 'events.json' && Array.isArray(result.data)) events = result.data;
  }

  manifest.counts.resumes = resumes.length;
  manifest.counts.portfolios = portfolios.length;
  manifest.counts.events = events.length;

  for (const r of resumes) {
    if (!r.s3_key) continue;
    try {
      const head = await getS3Client().send(
        new HeadObjectCommand({ Bucket: getBucketName(), Key: r.s3_key })
      );
      manifest.pdfObjects.push({
        resumeId: r.id,
        s3Key: r.s3_key,
        exists: true,
        contentLength: head.ContentLength,
        etag: head.ETag,
      });
    } catch (err: any) {
      manifest.pdfObjects.push({
        resumeId: r.id,
        s3Key: r.s3_key,
        exists: false,
        error: err?.name || 'HeadObjectFailed',
      });
    }
  }

  const manifestPath = path.join(backupDir, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf-8');

  console.log('Backup completed (read-only against S3):');
  console.log(`Manifest: ${manifestPath}`);
  console.log('Counts:', JSON.stringify(manifest.counts));
  console.log('PDF objects verified:', manifest.pdfObjects.filter((p: any) => p.exists).length);
}

main().catch((err) => {
  console.error('Backup failed:', err.message);
  process.exit(1);
});
