import { notFound } from 'next/navigation';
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

  return <TemplateFactory portfolio={portfolio as unknown as Portfolio} />;
}
