import AppShell from '@/components/app/design/AppShell'
import { DashboardProvider } from '@/components/DashboardProvider'
import { Portfolio } from '@/types/portfolio'
import { DashboardDialogs } from '@/components/DashboardDialogs'
import { fetchApi } from '@/lib/api-server'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [profileRes, portfoliosRes, resumesRes] = await Promise.all([
    fetchApi<{ profile: { full_name?: string; email?: string } }>('/api/profile'),
    fetchApi<{ portfolios: Portfolio[] }>('/api/portfolios'),
    fetchApi<{ resumes: any[] }>('/api/resumes'),
  ])

  const typedPortfolios = portfoliosRes?.portfolios || []
  const typedResumes = resumesRes?.resumes || []

  const userData = {
    email: profileRes?.profile?.email || 'open@portfolioforge.local',
    name: profileRes?.profile?.full_name || 'PortfolioForge User',
  }

  return (
    <DashboardProvider
      initialPortfolios={typedPortfolios}
      initialResumes={typedResumes}
      user={userData}
    >
      <AppShell user={userData}>
        {children}
        <DashboardDialogs />
      </AppShell>
    </DashboardProvider>
  )
}
