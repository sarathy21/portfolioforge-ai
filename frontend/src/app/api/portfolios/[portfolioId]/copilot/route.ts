import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser, UnauthorizedError } from '@/lib/auth';
import { assertValidUuid, BadRequestError } from '@/lib/server/api-auth';
import { runCopilot } from '@/lib/server/services/portfolio-copilot.service';
import { getPortfolioById } from '@/lib/server/services/store.service';

export const maxDuration = 60;

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  const requestId = Math.random().toString(36).substring(2, 10);

  try {
    const user = await requireAuthenticatedUser();
    const { portfolioId } = await context.params;
    assertValidUuid(portfolioId, 'portfolioId');
    const { action, target, currentContent, instruction } = await req.json();

    console.log(`[Copilot] request=${requestId} user=${user.id} portfolio=${portfolioId} target=${target} action=${action}`);

    if (!action || !target) {
      return NextResponse.json({ error: 'action and target are required' }, { status: 400 });
    }

    const existingPortfolio = await getPortfolioById(user.id, portfolioId);
    if (!existingPortfolio) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }

    const factualContext = existingPortfolio.content?.resumeAnalysis;
    if (!factualContext) {
      return NextResponse.json({ error: 'Cannot run copilot without factual resume context.' }, { status: 400 });
    }

    const suggestion = await runCopilot(action, target, currentContent || '', instruction || '', factualContext);
    return NextResponse.json({ success: true, result: suggestion });
  } catch (error: any) {
    if (error instanceof UnauthorizedError) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: error.message }, { status: 401 });
    }
    if (error instanceof BadRequestError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error(`[Copilot] request=${requestId} error="${error.message}"`);

    if (error.message?.includes('AI_TIMEOUT')) {
      return NextResponse.json({ error: 'AI_TIMEOUT', message: 'The AI service timed out.' }, { status: 504 });
    }
    if (error.message?.includes('AI_INVALID_RESPONSE')) {
      return NextResponse.json(
        { error: 'AI_INVALID_RESPONSE', message: 'The AI returned an invalid suggestion.' },
        { status: 422 }
      );
    }
    if (error.status === 429 || error.message?.includes('429')) {
      return NextResponse.json({ error: 'AI_RATE_LIMIT', message: 'AI service is temporarily busy.' }, { status: 429 });
    }

    return NextResponse.json({ error: 'Copilot failed: ' + (error.message || 'Unknown error') }, { status: 500 });
  }
}
