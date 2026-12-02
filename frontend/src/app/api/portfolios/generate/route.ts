import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { assertValidUuid, authErrorResponse } from '@/lib/server/api-auth';
import { ResumeAnalysisSchema } from '@/lib/server/services/nemotron.service';
import { normalizeResumeAnalysis } from '@/lib/server/services/resume-normalizer.service';
import { designPortfolio } from '@/lib/server/services/portfolio-designer.service';
import {
  createPortfolio,
  getProfile,
  getResumeById,
  isSlugTaken,
  listResumes,
} from '@/lib/server/services/store.service';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const requestId = Math.random().toString(36).substring(2, 10);
  const tStart = Date.now();

  try {
    const user = await requireAuthenticatedUser();
    const body = await req.json().catch(() => ({}));
    const { resumeId, template, direction } = body || {};
    console.log(`[Generate] request=${requestId} user=${user.id} start resumeId=${resumeId || 'latest'}`);

    let targetResume = null;

    if (resumeId) {
      assertValidUuid(resumeId, 'resumeId');
      const resume = await getResumeById(user.id, resumeId);
      if (!resume) {
        return NextResponse.json({ error: 'Requested resume not found.' }, { status: 404 });
      }
      if (resume.status !== 'analyzed') {
        return NextResponse.json({ error: 'Requested resume has not been fully analyzed yet.' }, { status: 400 });
      }
      targetResume = resume;
    } else {
      const allResumes = await listResumes(user.id);
      const analyzed = allResumes.filter((r) => r.status === 'analyzed');
      if (analyzed.length === 0) {
        return NextResponse.json(
          { error: 'No analyzed resume found. Please upload and analyze your resume first.' },
          { status: 400 }
        );
      }
      targetResume = analyzed[0];
    }

    const parsed = ResumeAnalysisSchema.safeParse(targetResume.analysis);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Stored resume analysis is malformed or invalid.' }, { status: 500 });
    }

    const normalizedAnalysis = normalizeResumeAnalysis(parsed.data);
    const tAi = Date.now();
    const specification = await designPortfolio(normalizedAnalysis, {
      template,
      direction,
    });
    console.log(`[Generate] request=${requestId} designPortfolioMs=${Date.now() - tAi}`);

    const profile = await getProfile(user.id, { email: user.email, name: user.name });
    const candidateName = normalizedAnalysis.personal?.name || profile.full_name || 'portfolio';
    const baseSlug =
      candidateName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'portfolio';

    let finalSlug = baseSlug;
    let attempt = 1;
    while (await isSlugTaken(finalSlug)) {
      attempt++;
      finalSlug = `${baseSlug}-${attempt}`;
    }

    const newPortfolio = await createPortfolio(user.id, {
      resume_id: targetResume.id,
      slug: finalSlug,
      template: specification.template,
      content: {
        specification,
        resumeAnalysis: normalizedAnalysis,
      },
    });

    console.log(`[Generate] request=${requestId} done totalMs=${Date.now() - tStart} portfolioId=${newPortfolio.id}`);

    return NextResponse.json(
      {
        portfolio: newPortfolio,
        specification,
      },
      { status: 201 }
    );
  } catch (error) {
    return authErrorResponse(error, 'Failed to generate portfolio');
  }
}
