import { redirect } from 'next/navigation'
import PageHeader from '@/components/app/design/PageHeader'
import Link from 'next/link'
import { LayoutTemplate } from 'lucide-react'
import { TEMPLATE_IDS } from '@/lib/template-ids'
import { DashboardOverviewPortfolios, DashboardOverviewResumes } from '@/components/DashboardOverviewClient'
import { fetchApi } from '@/lib/api-server'
import { getAuthenticatedUser } from '@/lib/auth'
import { Portfolio } from '@/types/portfolio'

export const dynamic = 'force-dynamic'

export default async function DashboardOverview() {
  const user = await getAuthenticatedUser()
  if (!user) {
    redirect('/login')
  }

  const [profileRes, portfoliosRes, resumesRes] = await Promise.all([
    fetchApi<{ profile: { full_name?: string } }>('/api/profile'),
    fetchApi<{ portfolios: Portfolio[] }>('/api/portfolios'),
    fetchApi<{ resumes: any[] }>('/api/resumes'),
  ])

  const typedPortfolios = portfoliosRes?.portfolios || []
  const typedResumes = resumesRes?.resumes || []

  const publishedCount = typedPortfolios.filter((p) => p.is_published).length
  const processingResumesCount = typedResumes.filter((r) => r.status === 'processing').length

  const firstName = profileRes?.profile?.full_name?.split(' ')[0] || 'there'

  return (
    <div className="space-y-10">
      <PageHeader
        title={`Good evening, ${firstName}.`}
        subtitle="Build something worth sharing."
      />

      {/* Real Stats Strip */}
      <div className="flex items-center gap-6 py-4 px-6 bg-[#FFFFFF] border border-[#E7EAF0] rounded-xl shadow-[0_1px_3px_rgba(16,24,40,0.02)]">
        <div className="flex flex-col flex-1">
          <span className="text-2xl font-semibold text-[#172033] tracking-tight mb-1">{typedPortfolios.length.toString().padStart(2, '0')}</span>
          <span className="text-[12px] font-medium text-[#667085] tracking-wide uppercase">Portfolios</span>
        </div>
        <div className="w-px h-12 bg-[#E7EAF0]" />
        <div className="flex flex-col flex-1">
          <span className="text-2xl font-semibold text-[#172033] tracking-tight mb-1">{publishedCount.toString().padStart(2, '0')}</span>
          <span className="text-[12px] font-medium text-[#667085] tracking-wide uppercase">Published</span>
        </div>
        <div className="w-px h-12 bg-[#E7EAF0]" />
        <div className="flex flex-col flex-1">
          <span className="text-2xl font-semibold text-[#172033] tracking-tight mb-1">{typedResumes.length.toString().padStart(2, '0')}</span>
          <span className="text-[12px] font-medium text-[#667085] tracking-wide uppercase">Resumes</span>
        </div>
        <div className="w-px h-12 bg-[#E7EAF0]" />
        <div className="flex flex-col flex-1">
          <span className="text-2xl font-semibold text-[#4F46E5] tracking-tight mb-1">{processingResumesCount.toString().padStart(2, '0')}</span>
          <span className="text-[12px] font-medium text-[#667085] tracking-wide uppercase">Processing</span>
        </div>
      </div>

      <Link
        href="/dashboard/templates"
        className="group flex items-center gap-4 rounded-xl border border-[#E7EAF0] bg-[#FFFFFF] px-5 py-4 shadow-[0_1px_3px_rgba(16,24,40,0.02)] transition-colors hover:border-[#C7D2FE] hover:bg-[#F8F9FF]"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#4F46E5]" aria-hidden="true">
          <LayoutTemplate className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-semibold text-[#172033]">Explore templates</span>
          <span className="block text-[13px] text-[#667085]">Browse all {TEMPLATE_IDS.length} free designs with live previews.</span>
        </span>
        <span className="text-[13px] font-medium text-[#4F46E5] group-hover:underline" aria-hidden="true">
          View
        </span>
      </Link>

      {/* Recent Portfolios */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[14px] font-semibold text-[#172033]">Recent portfolios</h3>
          <Link href="/dashboard/portfolios" className="text-[13px] font-medium text-[#667085] hover:text-[#4F46E5] transition-colors">View all</Link>
        </div>

        <DashboardOverviewPortfolios />
      </section>

      {/* Recent Resumes */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[14px] font-semibold text-[#172033]">Recent resumes</h3>
          <Link href="/dashboard/resumes" className="text-[13px] font-medium text-[#667085] hover:text-[#4F46E5] transition-colors">View all</Link>
        </div>

        <DashboardOverviewResumes />
      </section>
    </div>
  )
}
