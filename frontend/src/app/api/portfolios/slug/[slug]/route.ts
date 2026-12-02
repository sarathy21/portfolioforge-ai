import { NextRequest, NextResponse } from 'next/server';
import { getPortfolioBySlug } from '@/lib/server/services/store.service';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const portfolio = await getPortfolioBySlug(slug);
  if (!portfolio) {
    return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
  }
  return NextResponse.json({ portfolio });
}
