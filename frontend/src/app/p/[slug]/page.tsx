import { notFound } from 'next/navigation';
import { isTemplateLocked } from '@/lib/server/billing';
import { DEFAULT_TEMPLATE } from '@/lib/template-ids';
import TemplateFactory from '@/components/portfolio/TemplateFactory';
import { Portfolio } from '@/types/portfolio';
import { Metadata } from 'next';
import { getPublishedPortfolioBySlug } from '@/lib/server/services/store.service';
import { unstable_noStore as noStore } from 'next/cache';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  noStore();
  const { slug } = await params;
  const portfolio = await getPublishedPortfolioBySlug(slug);

  if (!portfolio) {
    return { title: 'Portfolio Not Found' };
  }

  const { personal, professional } = (portfolio.content as any).resumeAnalysis;

  return {
    title: `${personal.name} — ${professional.headline || 'Portfolio'}`,
    description: professional.summary || 'A professional portfolio.',
  };
}

export default async function PortfolioPage({ params }: { params: Promise<{ slug: string }> }) {
  noStore();
  const { slug } = await params;
  const portfolio = await getPublishedPortfolioBySlug(slug);

  if (!portfolio) {
    notFound();
  }

  // A lapsed subscription (or a switch made by regenerate) shows the free default; the saved choice is kept.
  const shown = portfolio as unknown as Portfolio;
  if (await isTemplateLocked(portfolio.user_id, shown.content.specification.template ?? shown.template, portfolio.free_template)) {
    shown.content.specification.template = DEFAULT_TEMPLATE;
  }

  return <TemplateFactory portfolio={shown} />;
}
