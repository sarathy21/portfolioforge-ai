import { NextRequest, NextResponse } from 'next/server';
import { ResumeAnalysisSchema } from '@/lib/server/services/nemotron.service';
import { normalizeResumeAnalysis } from '@/lib/server/services/resume-normalizer.service';
import { designPortfolio } from '@/lib/server/services/portfolio-designer.service';
import {
  DEFAULT_USER_ID,
  createPortfolio,
  getPortfolioBySlug,
  getProfile,
  getResumeById,
  listResumes,
} from '@/lib/server/services/store.service';

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { resumeId, template, direction } = body || {};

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
    const specification = await designPortfolio(normalizedAnalysis, {
      template,
      direction,
    });

    const profile = await getProfile();
    const candidateName = normalizedAnalysis.personal?.name || profile.full_name || 'portfolio';
    const baseSlug =
      candidateName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'portfolio';

    let finalSlug = baseSlug;
    let attempt = 1;
    while (await getPortfolioBySlug(finalSlug)) {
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
