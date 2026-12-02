import { NextRequest, NextResponse } from 'next/server';
import { ResumeAnalysisSchema } from '@/lib/server/services/nemotron.service';
import { normalizeResumeAnalysis } from '@/lib/server/services/resume-normalizer.service';
import { designPortfolio } from '@/lib/server/services/portfolio-designer.service';
import { getPortfolioById, getResumeById, updatePortfolio } from '@/lib/server/services/store.service';

export const maxDuration = 60;

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  const { portfolioId } = await context.params;

  try {
    const existingPortfolio = await getPortfolioById(portfolioId);
    if (!existingPortfolio) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }

    if (!existingPortfolio.resume_id) {
      return NextResponse.json(
        { error: 'Cannot regenerate this portfolio because it is not linked to a source resume.' },
        { status: 400 }
      );
    }

    const resume = await getResumeById(existingPortfolio.resume_id);
    if (!resume) {
      return NextResponse.json({ error: 'Linked resume not found.' }, { status: 404 });
    }

    if (resume.status !== 'analyzed') {
      return NextResponse.json({ error: 'Linked resume is not fully analyzed.' }, { status: 400 });
    }

    const parsed = ResumeAnalysisSchema.safeParse(resume.analysis);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Stored resume analysis is malformed or invalid.' }, { status: 500 });
    }

    const normalizedAnalysis = normalizeResumeAnalysis(parsed.data);
    const specification = await designPortfolio(normalizedAnalysis);

    const updatedPortfolio = await updatePortfolio(portfolioId, {
      template: specification.template,
      content: {
        specification,
        resumeAnalysis: normalizedAnalysis,
      },
    });

    return NextResponse.json({
      portfolio: updatedPortfolio,
      specification,
    });
  } catch (error: any) {
    console.error('Error regenerating portfolio:', error);
    return NextResponse.json(
      { error: 'Failed to regenerate portfolio: ' + (error.message || 'Unknown error') },
      { status: 500 }
    );
  }
}
