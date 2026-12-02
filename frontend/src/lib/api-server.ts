import { unstable_noStore as noStore } from 'next/cache';
import {
  getPortfolioById,
  getPortfolioBySlug,
  getProfile,
  getResumeById,
  listPortfolios,
  listResumes,
} from '@/lib/server/services/store.service';

export async function fetchApi<T>(path: string): Promise<T | null> {
  noStore();
  try {
    if (path === '/api/profile') {
      return { profile: await getProfile() } as T;
    }
    if (path === '/api/portfolios') {
      return { portfolios: await listPortfolios() } as T;
    }
    if (path === '/api/resumes') {
      return { resumes: await listResumes() } as T;
    }
    if (path.startsWith('/api/resumes/')) {
      const id = path.slice('/api/resumes/'.length);
      const resume = await getResumeById(id);
      return resume ? ({ resume } as T) : null;
    }
    if (path.startsWith('/api/portfolios/slug/')) {
      const slug = path.slice('/api/portfolios/slug/'.length);
      const portfolio = await getPortfolioBySlug(slug);
      return portfolio ? ({ portfolio } as T) : null;
    }
    if (path.startsWith('/api/portfolios/')) {
      const id = path.slice('/api/portfolios/'.length);
      const portfolio = await getPortfolioById(id);
      return portfolio ? ({ portfolio } as T) : null;
    }
    return null;
  } catch (err) {
    console.error(`fetchApi(${path}) failed:`, err);
    return null;
  }
}
