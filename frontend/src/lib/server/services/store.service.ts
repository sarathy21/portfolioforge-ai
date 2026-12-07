import crypto from 'crypto';
import { query } from '../db/client';

export interface ProfileRecord {
  id: string;
  full_name: string | null;
  email: string | null;
  username: string | null;
  created_at: string;
  updated_at: string;
}

export interface ResumeRecord {
  id: string;
  user_id: string;
  s3_key: string;
  original_filename: string;
  file_size: number;
  mime_type: string;
  status: 'uploaded' | 'processing' | 'analyzed' | 'failed';
  extracted_text?: string | null;
  analysis?: any;
  created_at: string;
  updated_at: string;
}

export interface PortfolioRecord {
  id: string;
  user_id: string;
  resume_id: string | null;
  slug: string;
  template: string;
  content: any;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface PortfolioEventRecord {
  id: string;
  portfolio_id: string;
  event_type: string;
  visitor_id: string;
  session_id: string;
  path?: string | null;
  referrer?: string | null;
  device_type?: string | null;
  metadata?: any;
  created_at: string;
}

// --- Profile (user-scoped) ---
export async function getProfile(
  userId: string,
  fallback?: { email?: string; name?: string | null }
): Promise<ProfileRecord> {
  const { rows } = await query<ProfileRecord>(
    'SELECT id, full_name, email, username, created_at, updated_at FROM profiles WHERE id = $1',
    [userId]
  );
  if (rows.length > 0) {
    return rows[0];
  }

  // Create initial profile row for verified authenticated user
  const { rows: inserted } = await query<ProfileRecord>(
    `INSERT INTO profiles (id, full_name, email)
     VALUES ($1, $2, $3)
     ON CONFLICT (id) DO UPDATE SET
       email = COALESCE(profiles.email, EXCLUDED.email),
       full_name = COALESCE(profiles.full_name, EXCLUDED.full_name)
     RETURNING id, full_name, email, username, created_at, updated_at`,
    [userId, fallback?.name || null, fallback?.email || null]
  );
  return inserted[0];
}

export async function updateProfile(
  userId: string,
  patch: Partial<Pick<ProfileRecord, 'full_name' | 'email' | 'username'>>
): Promise<ProfileRecord> {
  const { rows } = await query<ProfileRecord>(
    `INSERT INTO profiles (id, full_name, email, username)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (id) DO UPDATE SET
       full_name = COALESCE($2, profiles.full_name),
       email = COALESCE($3, profiles.email),
       username = COALESCE($4, profiles.username),
       updated_at = now()
     RETURNING id, full_name, email, username, created_at, updated_at`,
    [userId, patch.full_name ?? null, patch.email ?? null, patch.username ?? null]
  );
  return rows[0];
}

// --- Resumes (strictly owner-scoped by userId) ---
export async function listResumes(userId: string): Promise<ResumeRecord[]> {
  const { rows } = await query<ResumeRecord>(
    `SELECT id, user_id, s3_key, original_filename, file_size, mime_type, status,
            extracted_text, analysis, created_at, updated_at
     FROM resumes
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );
  return rows;
}

export async function getResumeById(userId: string, id: string): Promise<ResumeRecord | null> {
  const { rows } = await query<ResumeRecord>(
    `SELECT id, user_id, s3_key, original_filename, file_size, mime_type, status,
            extracted_text, analysis, created_at, updated_at
     FROM resumes
     WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  return rows[0] || null;
}

export async function getResumeByS3Key(userId: string, s3Key: string): Promise<ResumeRecord | null> {
  const { rows } = await query<ResumeRecord>(
    `SELECT id, user_id, s3_key, original_filename, file_size, mime_type, status,
            extracted_text, analysis, created_at, updated_at
     FROM resumes
     WHERE s3_key = $1 AND user_id = $2`,
    [s3Key, userId]
  );
  return rows[0] || null;
}

export async function createResume(
  userId: string,
  data: Omit<ResumeRecord, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<ResumeRecord> {
  const id = crypto.randomUUID();
  const { rows } = await query<ResumeRecord>(
    `INSERT INTO resumes (
       id, user_id, s3_key, original_filename, file_size, mime_type, status, extracted_text, analysis
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb)
     RETURNING id, user_id, s3_key, original_filename, file_size, mime_type, status,
               extracted_text, analysis, created_at, updated_at`,
    [
      id,
      userId,
      data.s3_key,
      data.original_filename,
      data.file_size,
      data.mime_type,
      data.status,
      data.extracted_text ?? null,
      data.analysis ? JSON.stringify(data.analysis) : null,
    ]
  );
  return rows[0];
}

export async function updateResume(
  userId: string,
  id: string,
  patch: Partial<Pick<ResumeRecord, 'status' | 'extracted_text' | 'analysis'>>
): Promise<ResumeRecord | null> {
  const { rows } = await query<ResumeRecord>(
    `UPDATE resumes
     SET status = COALESCE($3, status),
         extracted_text = COALESCE($4, extracted_text),
         analysis = COALESCE($5::jsonb, analysis),
         updated_at = now()
     WHERE id = $1 AND user_id = $2
     RETURNING id, user_id, s3_key, original_filename, file_size, mime_type, status,
               extracted_text, analysis, created_at, updated_at`,
    [
      id,
      userId,
      patch.status ?? null,
      patch.extracted_text ?? null,
      patch.analysis !== undefined ? JSON.stringify(patch.analysis) : null,
    ]
  );
  return rows[0] || null;
}

export async function deleteResume(userId: string, id: string): Promise<boolean> {
  const { rowCount } = await query(
    'DELETE FROM resumes WHERE id = $1 AND user_id = $2',
    [id, userId]
  );
  return (rowCount || 0) > 0;
}

// --- Portfolios (strictly owner-scoped by userId) ---
export async function listPortfolios(userId: string): Promise<PortfolioRecord[]> {
  const { rows } = await query<PortfolioRecord>(
    `SELECT id, user_id, resume_id, slug, template, content, is_published, created_at, updated_at
     FROM portfolios
     WHERE user_id = $1
     ORDER BY updated_at DESC`,
    [userId]
  );
  return rows;
}

export async function getPortfolioById(userId: string, id: string): Promise<PortfolioRecord | null> {
  const { rows } = await query<PortfolioRecord>(
    `SELECT id, user_id, resume_id, slug, template, content, is_published, created_at, updated_at
     FROM portfolios
     WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  return rows[0] || null;
}

export async function getPublishedPortfolioBySlug(slug: string): Promise<PortfolioRecord | null> {
  const { rows } = await query<PortfolioRecord>(
    `SELECT id, user_id, resume_id, slug, template, content, is_published, created_at, updated_at
     FROM portfolios
     WHERE slug = $1 AND is_published = TRUE`,
    [slug]
  );
  return rows[0] || null;
}

export async function isSlugTaken(slug: string): Promise<boolean> {
  const { rows } = await query<{ id: string }>(
    'SELECT id FROM portfolios WHERE slug = $1 LIMIT 1',
    [slug]
  );
  return rows.length > 0;
}

export async function createPortfolio(
  userId: string,
  data: Omit<PortfolioRecord, 'id' | 'user_id' | 'is_published' | 'created_at' | 'updated_at'>
): Promise<PortfolioRecord> {
  const id = crypto.randomUUID();
  const { rows } = await query<PortfolioRecord>(
    `INSERT INTO portfolios (id, user_id, resume_id, slug, template, content, is_published)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb, FALSE)
     RETURNING id, user_id, resume_id, slug, template, content, is_published, created_at, updated_at`,
    [
      id,
      userId,
      data.resume_id || null,
      data.slug,
      data.template,
      JSON.stringify(data.content),
    ]
  );
  return rows[0];
}

export async function updatePortfolio(
  userId: string,
  id: string,
  patch: Partial<Pick<PortfolioRecord, 'content' | 'template' | 'is_published'>>
): Promise<PortfolioRecord | null> {
  const { rows } = await query<PortfolioRecord>(
    `UPDATE portfolios
     SET content = COALESCE($3::jsonb, content),
         template = COALESCE($4, template),
         is_published = COALESCE($5, is_published),
         updated_at = now()
     WHERE id = $1 AND user_id = $2
     RETURNING id, user_id, resume_id, slug, template, content, is_published, created_at, updated_at`,
    [
      id,
      userId,
      patch.content !== undefined ? JSON.stringify(patch.content) : null,
      patch.template ?? null,
      patch.is_published ?? null,
    ]
  );
  return rows[0] || null;
}

export async function deletePortfolio(userId: string, id: string): Promise<boolean> {
  const { rowCount } = await query(
    'DELETE FROM portfolios WHERE id = $1 AND user_id = $2',
    [id, userId]
  );
  return (rowCount || 0) > 0;
}

// --- Contact messages ---
export interface ContactMessageRecord {
  id: string;
  portfolio_id: string;
  portfolio_slug: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
  read_at: string | null;
}

/**
 * Stores a visitor's message for a published portfolio. Returns null when the slug is unknown or unpublished.
 * `owner_email` is for the server-side notification only and must never be sent to the visitor.
 */
export async function insertContactMessage(
  slug: string,
  data: { name: string; email: string; message: string }
): Promise<{ id: string; owner_email: string | null } | null> {
  const { rows } = await query<{ id: string; owner_email: string | null }>(
    `WITH target AS (
       SELECT p.id, COALESCE(pr.email, p.content->'resumeAnalysis'->'personal'->>'email') AS owner_email
       FROM portfolios p
       LEFT JOIN profiles pr ON pr.id = p.user_id
       WHERE p.slug = $1 AND p.is_published = TRUE
     ), inserted AS (
       INSERT INTO contact_messages (id, portfolio_id, name, email, message)
       SELECT $2, target.id, $3, $4, $5 FROM target
       RETURNING id
     )
     SELECT inserted.id, target.owner_email FROM inserted, target`,
    [slug, crypto.randomUUID(), data.name, data.email, data.message]
  );
  return rows[0] || null;
}

/** Messages for every portfolio the user owns, newest first. */
export async function listContactMessages(userId: string): Promise<ContactMessageRecord[]> {
  const { rows } = await query<ContactMessageRecord>(
    `SELECT m.id, m.portfolio_id, p.slug AS portfolio_slug, m.name, m.email, m.message, m.created_at, m.read_at
     FROM contact_messages m
     JOIN portfolios p ON p.id = m.portfolio_id
     WHERE p.user_id = $1
     ORDER BY m.created_at DESC
     LIMIT 200`,
    [userId]
  );
  return rows;
}

/** Marks a message as read only if it belongs to one of the user's portfolios. */
export async function markContactMessageRead(userId: string, id: string): Promise<boolean> {
  const { rowCount } = await query(
    `UPDATE contact_messages m
     SET read_at = COALESCE(m.read_at, now())
     FROM portfolios p
     WHERE m.id = $1 AND p.id = m.portfolio_id AND p.user_id = $2`,
    [id, userId]
  );
  return (rowCount || 0) > 0;
}

// --- Portfolio Events ---
export async function insertPortfolioEvent(
  event: Omit<PortfolioEventRecord, 'id' | 'created_at'>
): Promise<PortfolioEventRecord | null> {
  const id = crypto.randomUUID();
  const { rows } = await query<PortfolioEventRecord>(
    `INSERT INTO portfolio_events (
       id, portfolio_id, event_type, visitor_id, session_id, path, referrer, device_type, metadata
     )
     SELECT $1, p.id, $3, $4, $5, $6, $7, $8, $9::jsonb
     FROM portfolios p
     WHERE p.id = $2 AND p.is_published = TRUE
     RETURNING id, portfolio_id, event_type, visitor_id, session_id, path, referrer, device_type, metadata, created_at`,
    [
      id,
      event.portfolio_id,
      event.event_type,
      event.visitor_id,
      event.session_id,
      event.path ?? null,
      event.referrer ?? null,
      event.device_type ?? null,
      JSON.stringify(event.metadata || {}),
    ]
  );
  return rows[0] || null;
}

export async function listPortfolioEventsSince(
  userId: string,
  portfolioId: string,
  sinceIso: string
): Promise<PortfolioEventRecord[]> {
  const { rows } = await query<PortfolioEventRecord>(
    `SELECT pe.id, pe.portfolio_id, pe.event_type, pe.visitor_id, pe.session_id,
            pe.path, pe.referrer, pe.device_type, pe.metadata, pe.created_at
     FROM portfolio_events pe
     JOIN portfolios p ON p.id = pe.portfolio_id
     WHERE pe.portfolio_id = $1 AND p.user_id = $2 AND pe.created_at >= $3
     ORDER BY pe.created_at ASC`,
    [portfolioId, userId, sinceIso]
  );
  return rows;
}
