import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const DATA_DIR = path.resolve(process.cwd(), 'data');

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

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJsonFile<T>(filename: string, fallback: T): T {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    return fallback;
  }
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonFile<T>(filename: string, data: T): void {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

// --- Profile ---
const DEFAULT_PROFILE: ProfileRecord = {
  id: DEFAULT_USER_ID,
  full_name: 'PortfolioForge User',
  email: 'open@portfolioforge.local',
  username: 'portfolioforge',
  updated_at: new Date().toISOString(),
};

export function getProfile(): ProfileRecord {
  return readJsonFile<ProfileRecord>('profile.json', DEFAULT_PROFILE);
}

export function updateProfile(patch: Partial<Pick<ProfileRecord, 'full_name' | 'email' | 'username'>>): ProfileRecord {
  const current = getProfile();
  const updated: ProfileRecord = {
    ...current,
    ...patch,
    updated_at: new Date().toISOString(),
  };
  writeJsonFile('profile.json', updated);
  return updated;
}

// --- Resumes ---
export function listResumes(): ResumeRecord[] {
  const items = readJsonFile<ResumeRecord[]>('resumes.json', []);
  return items.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export function getResumeById(id: string): ResumeRecord | null {
  const items = readJsonFile<ResumeRecord[]>('resumes.json', []);
  return items.find((r) => r.id === id) || null;
}

export function createResume(data: Omit<ResumeRecord, 'id' | 'created_at' | 'updated_at'>): ResumeRecord {
  const items = readJsonFile<ResumeRecord[]>('resumes.json', []);
  const now = new Date().toISOString();
  const record: ResumeRecord = {
    ...data,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  };
  items.push(record);
  writeJsonFile('resumes.json', items);
  return record;
}

export function updateResume(id: string, patch: Partial<ResumeRecord>): ResumeRecord | null {
  const items = readJsonFile<ResumeRecord[]>('resumes.json', []);
  const idx = items.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  items[idx] = {
    ...items[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  writeJsonFile('resumes.json', items);
  return items[idx];
}

export function deleteResume(id: string): boolean {
  const items = readJsonFile<ResumeRecord[]>('resumes.json', []);
  const next = items.filter((r) => r.id !== id);
  if (next.length === items.length) return false;
  writeJsonFile('resumes.json', next);
  return true;
}

// --- Portfolios ---
export function listPortfolios(): PortfolioRecord[] {
  const items = readJsonFile<PortfolioRecord[]>('portfolios.json', []);
  return items.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
}

export function getPortfolioById(id: string): PortfolioRecord | null {
  const items = readJsonFile<PortfolioRecord[]>('portfolios.json', []);
  return items.find((p) => p.id === id) || null;
}

export function getPortfolioBySlug(slug: string): PortfolioRecord | null {
  const items = readJsonFile<PortfolioRecord[]>('portfolios.json', []);
  return items.find((p) => p.slug === slug) || null;
}

export function createPortfolio(data: Omit<PortfolioRecord, 'id' | 'created_at' | 'updated_at'>): PortfolioRecord {
  const items = readJsonFile<PortfolioRecord[]>('portfolios.json', []);
  const now = new Date().toISOString();
  const record: PortfolioRecord = {
    ...data,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  };
  items.push(record);
  writeJsonFile('portfolios.json', items);
  return record;
}

export function updatePortfolio(id: string, patch: Partial<PortfolioRecord>): PortfolioRecord | null {
  const items = readJsonFile<PortfolioRecord[]>('portfolios.json', []);
  const idx = items.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  items[idx] = {
    ...items[idx],
    ...patch,
    updated_at: new Date().toISOString(),
  };
  writeJsonFile('portfolios.json', items);
  return items[idx];
}

export function deletePortfolio(id: string): boolean {
  const items = readJsonFile<PortfolioRecord[]>('portfolios.json', []);
  const next = items.filter((p) => p.id !== id);
  if (next.length === items.length) return false;
  writeJsonFile('portfolios.json', next);
  return true;
}

// --- Portfolio Events ---
export function insertPortfolioEvent(event: Omit<PortfolioEventRecord, 'id' | 'created_at'>): PortfolioEventRecord {
  const items = readJsonFile<PortfolioEventRecord[]>('events.json', []);
  const record: PortfolioEventRecord = {
    ...event,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  items.push(record);
  writeJsonFile('events.json', items);
  return record;
}

export function listPortfolioEventsSince(portfolioId: string, sinceIso: string): PortfolioEventRecord[] {
  const items = readJsonFile<PortfolioEventRecord[]>('events.json', []);
  const sinceTime = new Date(sinceIso).getTime();
  return items
    .filter((e) => e.portfolio_id === portfolioId && new Date(e.created_at).getTime() >= sinceTime)
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
}
