import { unstable_noStore as noStore } from 'next/cache';
import { getAuthenticatedUser } from '@/lib/auth';
import {
  getPortfolioById,
  getProfile,
  getPublishedPortfolioBySlug,
  getResumeById,
  listPortfolios,
  listResumes,
} from '@/lib/server/services/store.service';

export async function fetchApi<T>(path: string): Promise<T | null> {
  noStore();
  try {
    // Public published-only portfolio lookup
    if (path.startsWith('/api/portfolios/slug/')) {
      const slug = path.slice('/api/portfolios/slug/'.length);
      const portfolio = await getPublishedPortfolioBySlug(slug);
      return portfolio ? ({ portfolio } as T) : null;
    }

    // All other lookups require an authenticated user session
    const user = await getAuthenticatedUser();
    if (!user) return null;

    if (path === '/api/profile') {
      return { profile: await getProfile(user.id, { email: user.email, name: user.name }) } as T;
    }
    if (path === '/api/portfolios') {
      return { portfolios: await listPortfolios(user.id) } as T;
    }
    if (path === '/api/resumes') {
      return { resumes: await listResumes(user.id) } as T;
    }
    if (path.startsWith('/api/resumes/')) {
      const id = path.slice('/api/resumes/'.length);
      const resume = await getResumeById(user.id, id);
      return resume ? ({ resume } as T) : null;
    }
    if (path.startsWith('/api/portfolios/')) {
      const id = path.slice('/api/portfolios/'.length);
      const portfolio = await getPortfolioById(user.id, id);
      return portfolio ? ({ portfolio } as T) : null;
    }
    return null;
  } catch (err) {
    console.error(`fetchApi(${path}) failed:`, err);
    return null;
  }
}
