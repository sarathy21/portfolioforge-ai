import { createClient } from '@/utils/supabase/server'
import PageHeader from '@/components/app/design/PageHeader'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { DashboardOverviewPortfolios, DashboardOverviewResumes } from '@/components/DashboardOverviewClient'

export default async function DashboardOverview() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null // Handled by layout redirect
  }

  // Fetch portfolios
  const { data: portfolios } = await supabase
    .from('portfolios')
    .select('*')
    .eq('user_id', user?.id)
    .order('updated_at', { ascending: false })

  // Fetch resumes
  const { data: resumes } = await supabase
    .from('resumes')
    .select('*')
    .eq('user_id', user?.id)
    .order('created_at', { ascending: false })

  const typedPortfolios = portfolios || []
  const typedResumes = resumes || []
  
  const publishedCount = typedPortfolios.filter(p => p.is_published).length
  const processingResumesCount = typedResumes.filter(r => r.status === 'processing').length
  
  // We don't have the user name in the server component easily without passing it or fetching profile again,
  // but it's fine for the overview hero to use "Welcome back." or fetch the profile.
  const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', user?.id).single()
  const firstName = profile?.full_name?.split(' ')[0] || 'there'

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
