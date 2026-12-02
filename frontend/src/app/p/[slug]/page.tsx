import { notFound } from 'next/navigation'
import TemplateFactory from '@/components/portfolio/TemplateFactory'
import { Portfolio } from '@/types/portfolio'
import { Metadata } from 'next'
import { fetchApi } from '@/lib/api-server'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const res = await fetchApi<{ portfolio: Portfolio }>(`/api/portfolios/slug/${slug}`)
  const portfolio = res?.portfolio

  if (!portfolio) {
    return { title: 'Portfolio Not Found' }
  }

  const { personal, professional } = (portfolio.content as any).resumeAnalysis

  return {
    title: `${personal.name} — ${professional.headline || 'Portfolio'}`,
    description: professional.summary || 'A professional portfolio.',
  }
}

export default async function PortfolioPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const res = await fetchApi<{ portfolio: Portfolio }>(`/api/portfolios/slug/${slug}`)
  const portfolio = res?.portfolio

  if (!portfolio) {
    notFound()
  }

  return <TemplateFactory portfolio={portfolio} />
}
