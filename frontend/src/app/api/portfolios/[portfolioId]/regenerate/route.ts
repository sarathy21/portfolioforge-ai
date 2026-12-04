import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { assertValidUuid, authErrorResponse } from '@/lib/server/api-auth';
import { ResumeAnalysisSchema } from '@/lib/server/services/nemotron.service';
import { normalizeResumeAnalysis } from '@/lib/server/services/resume-normalizer.service';
import { designPortfolio } from '@/lib/server/services/portfolio-designer.service';
import { getPortfolioById, getResumeById, updatePortfolio } from '@/lib/server/services/store.service';

export const maxDuration = 60;

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const { portfolioId } = await context.params;
    assertValidUuid(portfolioId, 'portfolioId');

    const existingPortfolio = await getPortfolioById(user.id, portfolioId);
    if (!existingPortfolio) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }

    if (!existingPortfolio.resume_id) {
      return NextResponse.json(
        { error: 'Cannot regenerate this portfolio because it is not linked to a source resume.' },
        { status: 400 }
      );
    }

    const resume = await getResumeById(user.id, existingPortfolio.resume_id);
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
    // Regenerating redesigns the layout but keeps the light/dark mode the user already chose.
    const currentMode = (existingPortfolio.content as { specification?: { theme?: { mode?: unknown } } } | null)
      ?.specification?.theme?.mode;
    const specification = await designPortfolio(normalizedAnalysis, {
      mode: currentMode === 'light' || currentMode === 'dark' ? currentMode : undefined,
    });

    const updatedPortfolio = await updatePortfolio(user.id, portfolioId, {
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
  } catch (error) {
    return authErrorResponse(error, 'Failed to regenerate portfolio');
  }
}
