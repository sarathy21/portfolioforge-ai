import { NextRequest, NextResponse } from 'next/server';
import { ResumeAnalysisSchema } from '@/lib/server/services/nemotron.service';
import { normalizeResumeAnalysis } from '@/lib/server/services/resume-normalizer.service';
import { designPortfolio } from '@/lib/server/services/portfolio-designer.service';
import {
  DEFAULT_USER_ID,
  createPortfolio,
  getProfile,
  getResumeById,
  listPortfolios,
  listResumes,
} from '@/lib/server/services/store.service';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const requestId = Math.random().toString(36).substring(2, 10);
  const tStart = Date.now();
  const body = await req.json().catch(() => ({}));
  const { resumeId, template, direction } = body || {};
  console.log(`[Generate] request=${requestId} start resumeId=${resumeId || 'latest'} template=${template || 'auto'} direction=${direction || 'auto'}`);

  try {
    let targetResume = null;

    if (resumeId) {
      const resume = await getResumeById(resumeId);
      if (!resume) {
        return NextResponse.json({ error: 'Requested resume not found.' }, { status: 404 });
      }
      if (resume.status !== 'analyzed') {
        return NextResponse.json({ error: 'Requested resume has not been fully analyzed yet.' }, { status: 400 });
      }
      targetResume = resume;
    } else {
      const allResumes = await listResumes();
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

    const profile = await getProfile();
    const candidateName = normalizedAnalysis.personal?.name || profile.full_name || 'portfolio';
    const baseSlug =
      candidateName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'portfolio';

    const existingPortfolios = await listPortfolios();
    const existingSlugs = new Set(existingPortfolios.map((p) => p.slug));
    let finalSlug = baseSlug;
    let attempt = 1;
    while (existingSlugs.has(finalSlug)) {
      attempt++;
      finalSlug = `${baseSlug}-${attempt}`;
    }

    const newPortfolio = await createPortfolio({
      user_id: DEFAULT_USER_ID,
      resume_id: targetResume.id,
      slug: finalSlug,
      template: specification.template,
      content: {
        specification,
        resumeAnalysis: normalizedAnalysis,
      },
      is_published: false,
    });

    console.log(`[Generate] request=${requestId} done totalMs=${Date.now() - tStart} portfolioId=${newPortfolio.id}`);

    return NextResponse.json(
      {
        portfolio: newPortfolio,
        specification,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error generating portfolio:', error);
    return NextResponse.json(
      { error: 'Failed to generate portfolio: ' + (error.message || 'Unknown error') },
      { status: 500 }
    );
  }
}
