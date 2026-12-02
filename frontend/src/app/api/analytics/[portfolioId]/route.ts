import { NextRequest, NextResponse } from 'next/server';
import { getPortfolioAnalyticsSummary } from '@/lib/server/services/analytics.service';
import { getPortfolioById } from '@/lib/server/services/store.service';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ portfolioId: string }> }
) {
  const { portfolioId } = await context.params;
  const daysParam = req.nextUrl.searchParams.get('days');
  const days = parseInt(daysParam || '30', 10) || 30;

  try {
    const portfolio = await getPortfolioById(portfolioId);
    if (!portfolio) {
      return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
    }

    const summary = await getPortfolioAnalyticsSummary(portfolioId, days);
    return NextResponse.json(summary);
  } catch (error: any) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
