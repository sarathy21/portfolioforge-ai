import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import TemplateFactory from '@/components/portfolio/TemplateFactory'
import { Portfolio } from '@/types/portfolio'
import { Metadata } from 'next'

// Next.js dynamic metadata generation for SEO
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()

  // We need to fetch basic info for metadata safely
  const { data: portfolio } = await supabase
    .from('portfolios')
    .select('is_published, content, user_id')
    .eq('slug', slug)
    .maybeSingle()

  if (!portfolio) {
    return { title: 'Portfolio Not Found' }
  }

  // Get current user if any to allow owner to see proper metadata
  const { data: { user } } = await supabase.auth.getUser()
  const isOwner = user?.id === portfolio.user_id

  // If unpublished, return generic metadata UNLESS the viewer is the owner
  if (!portfolio.is_published && !isOwner) {
    return { title: 'Private Portfolio' }
  }

  const { personal, professional } = (portfolio.content as any).resumeAnalysis

  return {
    title: `${personal.name} — ${professional.headline || 'Portfolio'}`,
    description: professional.summary || 'A professional portfolio.',
  }
}

export default async function PortfolioPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createClient()

  // Get current user if any
  const { data: { user } } = await supabase.auth.getUser()

  // Fetch the portfolio by slug
  const { data: portfolio, error } = await supabase
    .from('portfolios')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()

  if (error || !portfolio) {
    notFound()
  }

  const isOwner = user?.id === portfolio.user_id

  // If unpublished, ONLY the owner can see it
  if (!portfolio.is_published && !isOwner) {
    notFound()
  }

  return (
    <TemplateFactory portfolio={portfolio as unknown as Portfolio} />
  )
}
