import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import AnalyticsDashboard from './AnalyticsDashboard'

export const metadata = {
  title: 'Analytics | PortfolioForge',
}

export default async function AnalyticsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Get user's portfolios to pass as options (if multiple)
  const { data: portfolios } = await supabase
    .from('portfolios')
    .select('id, slug, is_published, content')
    .eq('user_id', user.id)

  const activePortfolios = portfolios?.map(p => ({
    id: p.id,
    slug: p.slug,
    name: (p.content as any)?.resumeAnalysis?.personal?.name || p.slug,
    is_published: !!p.is_published
  })) || []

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
