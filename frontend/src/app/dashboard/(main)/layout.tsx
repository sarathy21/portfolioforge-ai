import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import AppShell from '@/components/app/design/AppShell'
import { DashboardProvider } from '@/components/DashboardProvider'
import { Portfolio } from '@/types/portfolio'

import { DashboardDialogs } from '@/components/DashboardDialogs'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fetch portfolios
  const { data: portfolios } = await supabase
    .from('portfolios')
    .select('*')
    .eq('user_id', user.id)
    .order('updated_at', { ascending: false })

  // Fetch resumes
  const { data: resumes } = await supabase
    .from('resumes')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const typedPortfolios = (portfolios || []) as unknown as Portfolio[]
  const typedResumes = resumes || []

  const userData = {
    email: user.email || '',
    name: profile?.full_name || user.email?.split('@')[0] || 'User'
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
