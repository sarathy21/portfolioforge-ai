import { redirect } from 'next/navigation'
import AnalyticsDashboard from './AnalyticsDashboard'
import { fetchApi } from '@/lib/api-server'
import { getAuthenticatedUser } from '@/lib/auth'
import { Portfolio } from '@/types/portfolio'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Analytics | PortfolioForge',
}

export default async function AnalyticsPage() {
  const user = await getAuthenticatedUser()
  if (!user) {
    redirect('/login')
  }

  const portfoliosRes = await fetchApi<{ portfolios: Portfolio[] }>('/api/portfolios')
  const portfolios = portfoliosRes?.portfolios || []

  const activePortfolios = portfolios.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: (p.content as any)?.resumeAnalysis?.personal?.name || p.slug,
    is_published: !!p.is_published,
  }))

  return (
    <div className="w-full">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">Analytics</h1>
        <p className="text-sm text-slate-500 mt-1">Track your portfolio performance and visitor engagement.</p>
      </div>

      <AnalyticsDashboard portfolios={activePortfolios} />
    </div>
  )
}
