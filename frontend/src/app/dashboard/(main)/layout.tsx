import { redirect } from 'next/navigation'
import AppShell from '@/components/app/design/AppShell'
import { DashboardProvider } from '@/components/DashboardProvider'
import { Portfolio } from '@/types/portfolio'
import { DashboardDialogs } from '@/components/DashboardDialogs'
import { fetchApi } from '@/lib/api-server'
import { getAuthenticatedUser } from '@/lib/auth'
import { lockedTemplates } from '@/lib/server/billing'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getAuthenticatedUser()
  if (!user) {
    redirect('/login')
  }

  const [profileRes, portfoliosRes, resumesRes, locked] = await Promise.all([
    fetchApi<{ profile: { full_name?: string; email?: string } }>('/api/profile'),
    fetchApi<{ portfolios: Portfolio[] }>('/api/portfolios'),
    fetchApi<{ resumes: any[] }>('/api/resumes'),
    lockedTemplates(user.id),
  ])

  const typedPortfolios = portfoliosRes?.portfolios || []
  const typedResumes = resumesRes?.resumes || []

  const userData = {
    email: profileRes?.profile?.email || user.email,
    name: profileRes?.profile?.full_name || user.name || user.email.split('@')[0] || 'User',
  }

  return (
    <DashboardProvider
      initialPortfolios={typedPortfolios}
      initialResumes={typedResumes}
      user={userData}
      lockedTemplates={locked}
    >
      <AppShell user={userData}>
        {children}
        <DashboardDialogs />
      </AppShell>
    </DashboardProvider>
  )
}
