import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { assertValidUuid, authErrorResponse } from '@/lib/server/api-auth';
import { getPortfolioAnalyticsSummary } from '@/lib/server/services/analytics.service';
import { getPortfolioById } from '@/lib/server/services/store.service';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  try {
    const user = await requireAuthenticatedUser();
    const { portfolioId } = await context.params;
    assertValidUuid(portfolioId, 'portfolioId');
    const daysParam = req.nextUrl.searchParams.get('days');
    const days = parseInt(daysParam || '30', 10) || 30;

    const portfolio = await getPortfolioById(user.id, portfolioId);
    if (!portfolio) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }

    const summary = await getPortfolioAnalyticsSummary(user.id, portfolioId, days);
    return NextResponse.json(summary);
  } catch (error) {
    return authErrorResponse(error, 'Failed to fetch analytics');
  }
}
