import { NextRequest, NextResponse } from 'next/server';
import { getPublishedPortfolioBySlug } from '@/lib/server/services/store.service';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const portfolio = await getPublishedPortfolioBySlug(slug);
  if (!portfolio) {
    return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });
  }

  return NextResponse.json({
    portfolio: {
      id: portfolio.id,
      slug: portfolio.slug,
      template: portfolio.template,
      content: portfolio.content,
      is_published: portfolio.is_published,
      created_at: portfolio.created_at,
      updated_at: portfolio.updated_at,
    },
  });
}
