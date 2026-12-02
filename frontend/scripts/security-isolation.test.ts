import assert from 'node:assert/strict';
import test from 'node:test';
import { NextRequest } from 'next/server';

import { GET as getProfileRoute, PUT as putProfileRoute } from '../src/app/api/profile/route';
import { GET as listResumesRoute, POST as createResumeRoute } from '../src/app/api/resumes/route';
import { POST as uploadResumeRoute } from '../src/app/api/resumes/upload/route';
import { POST as downloadUrlRoute } from '../src/app/api/resumes/download-url/route';
import { GET as getResumeRoute, DELETE as deleteResumeRoute } from '../src/app/api/resumes/[resumeId]/route';
import { POST as analyzeResumeRoute } from '../src/app/api/resumes/[resumeId]/analyze/route';
import { GET as listPortfoliosRoute } from '../src/app/api/portfolios/route';
import { POST as generatePortfolioRoute } from '../src/app/api/portfolios/generate/route';
import {
  GET as getPortfolioRoute,
  PUT as updatePortfolioRoute,
  DELETE as deletePortfolioRoute,
} from '../src/app/api/portfolios/[portfolioId]/route';
import { PATCH as publishPortfolioRoute } from '../src/app/api/portfolios/[portfolioId]/publish/route';
import { POST as regeneratePortfolioRoute } from '../src/app/api/portfolios/[portfolioId]/regenerate/route';
import { POST as copilotRoute } from '../src/app/api/portfolios/[portfolioId]/copilot/route';
import { GET as getAnalyticsRoute } from '../src/app/api/analytics/[portfolioId]/route';
import { GET as getPublicSlugRoute } from '../src/app/api/portfolios/slug/[slug]/route';
import { middleware } from '../src/middleware';
import { assertValidUuid, BadRequestError } from '../src/lib/server/api-auth';
import { _setTestDbPool } from '../src/lib/server/db/client';
import {
  createPortfolio,
  deletePortfolio,
  getPortfolioById,
  getPublishedPortfolioBySlug,
  getResumeById,
  getResumeByS3Key,
  updatePortfolio,
} from '../src/lib/server/services/store.service';
import { generateResumeDownloadUrl, isUserOwnedS3Key } from '../src/lib/server/services/s3.service';
import { downloadResumeFromS3 } from '../src/lib/server/services/resume.service';

const USER_A = '11111111-1111-4111-8111-111111111111';
const USER_B = '22222222-2222-4222-8222-222222222222';
const RESUME_A_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PORTFOLIO_A_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

test('1. Unauthenticated requests fail closed with 401 across all protected API routes', async () => {
  const prevUrl = process.env.NEON_AUTH_BASE_URL;
  const prevSecret = process.env.NEON_AUTH_COOKIE_SECRET;
  delete process.env.NEON_AUTH_BASE_URL;
  delete process.env.NEON_AUTH_COOKIE_SECRET;

  try {
    const ctxResume = { params: Promise.resolve({ resumeId: RESUME_A_ID }) };
    const ctxPortfolio = { params: Promise.resolve({ portfolioId: PORTFOLIO_A_ID }) };

    const checks: Array<[string, Promise<Response>]> = [
      ['GET /api/profile', getProfileRoute()],
      ['PUT /api/profile', putProfileRoute(new NextRequest('http://localhost/api/profile', { method: 'PUT', body: '{}' }))],
      ['GET /api/resumes', listResumesRoute()],
      ['POST /api/resumes', createResumeRoute(new NextRequest('http://localhost/api/resumes', { method: 'POST', body: '{}' }))],
      ['POST /api/resumes/upload', uploadResumeRoute(new NextRequest('http://localhost/api/resumes/upload', { method: 'POST' }))],
      ['POST /api/resumes/download-url', downloadUrlRoute(new NextRequest('http://localhost/api/resumes/download-url', { method: 'POST', body: '{}' }))],
      ['GET /api/resumes/[id]', getResumeRoute(new NextRequest('http://localhost/api/resumes/1'), ctxResume)],
      ['DELETE /api/resumes/[id]', deleteResumeRoute(new NextRequest('http://localhost/api/resumes/1', { method: 'DELETE' }), ctxResume)],
      ['POST /api/resumes/[id]/analyze', analyzeResumeRoute(new NextRequest('http://localhost/api/resumes/1/analyze', { method: 'POST' }), ctxResume)],
      ['GET /api/portfolios', listPortfoliosRoute()],
      ['POST /api/portfolios/generate', generatePortfolioRoute(new NextRequest('http://localhost/api/portfolios/generate', { method: 'POST', body: '{}' }))],
      ['GET /api/portfolios/[id]', getPortfolioRoute(new NextRequest('http://localhost/api/portfolios/2'), ctxPortfolio)],
      ['PUT /api/portfolios/[id]', updatePortfolioRoute(new NextRequest('http://localhost/api/portfolios/2', { method: 'PUT', body: '{}' }), ctxPortfolio)],
      ['PATCH /api/portfolios/[id]/publish', publishPortfolioRoute(new NextRequest('http://localhost/api/portfolios/2/publish', { method: 'PATCH', body: '{}' }), ctxPortfolio)],
      ['POST /api/portfolios/[id]/regenerate', regeneratePortfolioRoute(new NextRequest('http://localhost/api/portfolios/2/regenerate', { method: 'POST' }), ctxPortfolio)],
      ['DELETE /api/portfolios/[id]', deletePortfolioRoute(new NextRequest('http://localhost/api/portfolios/2', { method: 'DELETE' }), ctxPortfolio)],
      ['POST /api/portfolios/[id]/copilot', copilotRoute(new NextRequest('http://localhost/api/portfolios/2/copilot', { method: 'POST', body: '{}' }), ctxPortfolio)],
      ['GET /api/analytics/[id]', getAnalyticsRoute(new NextRequest('http://localhost/api/analytics/2'), ctxPortfolio)],
    ];

    for (const [label, promise] of checks) {
      const res = await promise;
      assert.equal(res.status, 401, `${label} must return 401 when unauthenticated`);
    }
  } finally {
    if (prevUrl) process.env.NEON_AUTH_BASE_URL = prevUrl;
    if (prevSecret) process.env.NEON_AUTH_COOKIE_SECRET = prevSecret;
  }
});

test('2. Unauthenticated /dashboard middleware redirects to /login', async () => {
  const prevUrl = process.env.NEON_AUTH_BASE_URL;
  delete process.env.NEON_AUTH_BASE_URL;

  try {
    const res = await middleware(new NextRequest('http://localhost:3000/dashboard'));
    assert.equal(res.status, 307);
    assert.ok(res.headers.get('location')?.endsWith('/login'));
  } finally {
    if (prevUrl) process.env.NEON_AUTH_BASE_URL = prevUrl;
  }
});

test('3. UUID parameter validation rejects malformed IDs with BadRequestError', () => {
  assert.equal(assertValidUuid(USER_A, 'userId'), USER_A);
  assert.throws(() => assertValidUuid('not-a-uuid', 'resumeId'), BadRequestError);
  assert.throws(() => assertValidUuid('', 'portfolioId'), BadRequestError);
});

test('4. S3 key ownership checks isolate User A and User B', async () => {
  const userAKey = `resumes/${USER_A}/abc.pdf`;
  const userBKey = `resumes/${USER_B}/def.pdf`;

  assert.equal(isUserOwnedS3Key(USER_A, userAKey), true);
  assert.equal(isUserOwnedS3Key(USER_B, userAKey), false);
  assert.equal(isUserOwnedS3Key(USER_A, userBKey), false);
  assert.equal(isUserOwnedS3Key(USER_A, 'resumes/open-user/legacy.pdf'), false);

  await assert.rejects(
    () => generateResumeDownloadUrl(USER_B, userAKey, false),
    /Access denied/
  );
  await assert.rejects(
    () => downloadResumeFromS3(USER_B, userAKey, false),
    /Access denied/
  );
});

test('5. Two-account DB store isolation & private-by-default portfolio enforcement', async () => {
  const resumes = [
    {
      id: RESUME_A_ID,
      user_id: USER_A,
      s3_key: `resumes/${USER_A}/a.pdf`,
      original_filename: 'a.pdf',
      file_size: 1000,
      mime_type: 'application/pdf',
      status: 'analyzed',
      extracted_text: 'PRIVATE',
      analysis: {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ];
  const portfolios: any[] = [];

  const mockPool: any = {
    async query(sql: string, params: any[] = []) {
      const s = sql.replace(/\s+/g, ' ').trim();
      if (s.startsWith('INSERT INTO portfolios')) {
        const record = {
          id: params[0],
          user_id: params[1],
          resume_id: params[2],
          slug: params[3],
          template: params[4],
          content: JSON.parse(params[5]),
          is_published: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        portfolios.push(record);
        return { rows: [record], rowCount: 1 };
      }
      if (s.includes('FROM resumes WHERE id = $1 AND user_id = $2')) {
        const rows = resumes.filter((r) => r.id === params[0] && r.user_id === params[1]);
        return { rows, rowCount: rows.length };
      }
      if (s.includes('FROM resumes WHERE s3_key = $1 AND user_id = $2')) {
        const rows = resumes.filter((r) => r.s3_key === params[0] && r.user_id === params[1]);
        return { rows, rowCount: rows.length };
      }
      if (s.includes('FROM portfolios WHERE id = $1 AND user_id = $2')) {
        const rows = portfolios.filter((p) => p.id === params[0] && p.user_id === params[1]);
        return { rows, rowCount: rows.length };
      }
      if (s.includes('FROM portfolios WHERE slug = $1 AND is_published = TRUE')) {
        const rows = portfolios.filter((p) => p.slug === params[0] && p.is_published === true);
        return { rows, rowCount: rows.length };
      }
      if (s.startsWith('UPDATE portfolios SET')) {
        const idx = portfolios.findIndex((p) => p.id === params[0] && p.user_id === params[1]);
        if (idx === -1) return { rows: [], rowCount: 0 };
        if (params[4] !== null) portfolios[idx].is_published = params[4];
        return { rows: [portfolios[idx]], rowCount: 1 };
      }
      if (s.startsWith('DELETE FROM portfolios WHERE id = $1 AND user_id = $2')) {
        const before = portfolios.length;
        const remaining = portfolios.filter((p) => !(p.id === params[0] && p.user_id === params[1]));
        portfolios.splice(0, portfolios.length, ...remaining);
        return { rows: [], rowCount: before - portfolios.length };
      }
      throw new Error('Unhandled mock SQL: ' + s);
    },
  };

  _setTestDbPool(mockPool);
  try {
    // User A creates portfolio -> private by default
    const created = await createPortfolio(USER_A, {
      resume_id: RESUME_A_ID,
      slug: 'user-a-site',
      template: 'modern-developer',
      content: { specification: {}, resumeAnalysis: {} },
    });
    assert.equal(created.is_published, false);
    assert.equal(created.user_id, USER_A);

    // User A can read own resume & portfolio; User B cannot
    assert.ok(await getResumeById(USER_A, RESUME_A_ID));
    assert.equal(await getResumeById(USER_B, RESUME_A_ID), null);
    assert.ok(await getResumeByS3Key(USER_A, `resumes/${USER_A}/a.pdf`));
    assert.equal(await getResumeByS3Key(USER_B, `resumes/${USER_A}/a.pdf`), null);
    assert.ok(await getPortfolioById(USER_A, created.id));
    assert.equal(await getPortfolioById(USER_B, created.id), null);

    // User B cannot update or delete User A's portfolio
    assert.equal(await updatePortfolio(USER_B, created.id, { is_published: true }), null);
    assert.equal(await deletePortfolio(USER_B, created.id), false);
    assert.ok(await getPortfolioById(USER_A, created.id));

    // Unpublished portfolio returns null from public slug lookup and 404 from API
    assert.equal(await getPublishedPortfolioBySlug('user-a-site'), null);
    const pubRes404 = await getPublicSlugRoute(new NextRequest('http://localhost/api/portfolios/slug/user-a-site'), {
      params: Promise.resolve({ slug: 'user-a-site' }),
    });
    assert.equal(pubRes404.status, 404);

    // Owner publishes -> public slug returns 200 without user_id
    const published = await updatePortfolio(USER_A, created.id, { is_published: true });
    assert.equal(published?.is_published, true);
    const pubRes200 = await getPublicSlugRoute(new NextRequest('http://localhost/api/portfolios/slug/user-a-site'), {
      params: Promise.resolve({ slug: 'user-a-site' }),
    });
    assert.equal(pubRes200.status, 200);
    const pubJson = await pubRes200.json();
    assert.equal(pubJson.portfolio.slug, 'user-a-site');
    assert.equal('user_id' in pubJson.portfolio, false);
  } finally {
    _setTestDbPool(null);
  }
});
