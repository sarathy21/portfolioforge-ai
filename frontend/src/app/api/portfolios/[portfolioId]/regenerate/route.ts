import { NextRequest, NextResponse } from 'next/server';
import { isTemplateLocked } from '@/lib/server/billing';
import { normalizeTemplateId } from '@/lib/template-ids';
import { requireAuthenticatedUser } from '@/lib/auth';
import { HOUR_MS, rateLimit } from '@/lib/server/rate-limit';
import { assertValidUuid, authErrorResponse } from '@/lib/server/api-auth';
import { ResumeAnalysisSchema } from '@/lib/server/services/nemotron.service';
import { normalizeResumeAnalysis } from '@/lib/server/services/resume-normalizer.service';
import { designPortfolio } from '@/lib/server/services/portfolio-designer.service';
import { getPortfolioById, getResumeById, updatePortfolio } from '@/lib/server/services/store.service';
import { ThemeCustomSchema } from '@/lib/server/schemas/portfolio-specification.schema';

export const maxDuration = 60;

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    // One shared hourly budget for the paid AI calls.
    if (!rateLimit(`ai:${user.id}`, 20, HOUR_MS)) {
      return NextResponse.json({ error: 'Too many AI requests. Please try again in an hour.' }, { status: 429 });
    }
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
    // Regenerating redesigns the layout but keeps the user's own choices: light/dark mode,
    // customisation (theme.custom) and density. Each is re-validated before it is carried over.
    const currentTheme = (existingPortfolio.content as { specification?: { theme?: Record<string, unknown> } } | null)
      ?.specification?.theme;
    const currentMode = currentTheme?.mode;
    const specification = await designPortfolio(normalizedAnalysis, {
      mode: currentMode === 'light' || currentMode === 'dark' ? currentMode : undefined,
    });
    if (await isTemplateLocked(user.id, specification.template, existingPortfolio.free_template)) {
      specification.template = normalizeTemplateId(existingPortfolio.content?.specification?.template ?? existingPortfolio.template);
    }
    const keptCustom = ThemeCustomSchema.safeParse(currentTheme?.custom);
    if (currentTheme?.custom !== undefined && keptCustom.success) specification.theme.custom = keptCustom.data;
    const keptDensity = (currentTheme?.typography as { density?: unknown } | undefined)?.density;
    if (keptDensity === 'compact' || keptDensity === 'comfortable') {
      specification.theme.typography = { ...specification.theme.typography, density: keptDensity };
    }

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
