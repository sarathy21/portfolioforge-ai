import crypto from 'crypto';
import { GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getS3Client, getBucketName } from './s3.service';

export const DEFAULT_USER_ID = 'open-user';

export interface ProfileRecord {
  id: string;
  full_name: string;
  email: string;
  username: string;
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
  path?: string;
  referrer?: string;
  device_type?: string;
  metadata?: any;
  created_at: string;
}

async function readJsonFromS3<T>(filename: string, fallback: T): Promise<T> {
  try {
    const res = await getS3Client().send(
      new GetObjectCommand({
        Bucket: getBucketName(),
        Key: `resumes/_data/${filename}`,
      })
    );
    if (!res.Body) return fallback;
    const text = await res.Body.transformToString('utf-8');
    return JSON.parse(text) as T;
  } catch (err: any) {
    if (err?.name === 'NoSuchKey' || err?.$metadata?.httpStatusCode === 404) {
      return fallback;
    }
    console.error(`Error reading resumes/_data/${filename} from S3:`, err?.message || err);
    return fallback;
  }
}

async function writeJsonToS3<T>(filename: string, data: T): Promise<void> {
  await getS3Client().send(
    new PutObjectCommand({
      Bucket: getBucketName(),
      Key: `resumes/_data/${filename}`,
      Body: JSON.stringify(data, null, 2),
      ContentType: 'application/json',
    })
  );
}

// --- Profile ---
const DEFAULT_PROFILE: ProfileRecord = {
  id: DEFAULT_USER_ID,
  full_name: 'PortfolioForge User',
  email: 'open@portfolioforge.local',
  username: 'portfolioforge',
  updated_at: new Date().toISOString(),
};

export async function getProfile(): Promise<ProfileRecord> {
  return readJsonFromS3<ProfileRecord>('profile.json', DEFAULT_PROFILE);
}

export async function updateProfile(
  patch: Partial<Pick<ProfileRecord, 'full_name' | 'email' | 'username'>>
): Promise<ProfileRecord> {
  const current = await getProfile();
  const updated: ProfileRecord = {
    ...current,
    ...patch,
    updated_at: new Date().toISOString(),
  };
  await writeJsonToS3('profile.json', updated);
  return updated;
}

// --- Resumes ---
export async function listResumes(): Promise<ResumeRecord[]> {
  const items = await readJsonFromS3<ResumeRecord[]>('resumes.json', []);
  return items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function getResumeById(id: string): Promise<ResumeRecord | null> {
  const items = await readJsonFromS3<ResumeRecord[]>('resumes.json', []);
  return items.find((r) => r.id === id) || null;
}

export async function createResume(
  data: Omit<ResumeRecord, 'id' | 'created_at' | 'updated_at'>
): Promise<ResumeRecord> {
  const items = await readJsonFromS3<ResumeRecord[]>('resumes.json', []);
  const now = new Date().toISOString();
  const record: ResumeRecord = {
    ...data,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  };
  items.push(record);
  await writeJsonToS3('resumes.json', items);
  return record;
}

export async function updateResume(id: string, patch: Partial<ResumeRecord>): Promise<ResumeRecord | null> {
  const items = await readJsonFromS3<ResumeRecord[]>('resumes.json', []);
  const idx = items.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  items[idx] = {
    ...items[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  await writeJsonToS3('resumes.json', items);
  return items[idx];
}

export async function deleteResume(id: string): Promise<boolean> {
  const items = await readJsonFromS3<ResumeRecord[]>('resumes.json', []);
  const next = items.filter((r) => r.id !== id);
  if (next.length === items.length) return false;
  await writeJsonToS3('resumes.json', next);
  return true;
}

// --- Portfolios ---
export async function listPortfolios(): Promise<PortfolioRecord[]> {
  const items = await readJsonFromS3<PortfolioRecord[]>('portfolios.json', []);
  return items.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
}

export async function getPortfolioById(id: string): Promise<PortfolioRecord | null> {
  const items = await readJsonFromS3<PortfolioRecord[]>('portfolios.json', []);
  return items.find((p) => p.id === id) || null;
}

export async function getPortfolioBySlug(slug: string): Promise<PortfolioRecord | null> {
  const items = await readJsonFromS3<PortfolioRecord[]>('portfolios.json', []);
  return items.find((p) => p.slug === slug) || null;
}

export async function createPortfolio(
  data: Omit<PortfolioRecord, 'id' | 'created_at' | 'updated_at'>
): Promise<PortfolioRecord> {
  const items = await readJsonFromS3<PortfolioRecord[]>('portfolios.json', []);
  const now = new Date().toISOString();
  const record: PortfolioRecord = {
    ...data,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  };
  items.push(record);
  await writeJsonToS3('portfolios.json', items);
  return record;
}

export async function updatePortfolio(id: string, patch: Partial<PortfolioRecord>): Promise<PortfolioRecord | null> {
  const items = await readJsonFromS3<PortfolioRecord[]>('portfolios.json', []);
  const idx = items.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  items[idx] = {
    ...items[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  await writeJsonToS3('portfolios.json', items);
  return items[idx];
}

export async function deletePortfolio(id: string): Promise<boolean> {
  const items = await readJsonFromS3<PortfolioRecord[]>('portfolios.json', []);
  const next = items.filter((p) => p.id !== id);
  if (next.length === items.length) return false;
  await writeJsonToS3('portfolios.json', next);
  return true;
}

// --- Portfolio Events ---
export async function insertPortfolioEvent(
  event: Omit<PortfolioEventRecord, 'id' | 'created_at'>
): Promise<PortfolioEventRecord> {
  const items = await readJsonFromS3<PortfolioEventRecord[]>('events.json', []);
  const record: PortfolioEventRecord = {
    ...event,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  items.push(record);
  await writeJsonToS3('events.json', items);
  return record;
}

export async function listPortfolioEventsSince(
  portfolioId: string,
  sinceIso: string
): Promise<PortfolioEventRecord[]> {
  const items = await readJsonFromS3<PortfolioEventRecord[]>('events.json', []);
  const sinceTime = new Date(sinceIso).getTime();
  return items
    .filter((e) => e.portfolio_id === portfolioId && new Date(e.created_at).getTime() >= sinceTime)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}
