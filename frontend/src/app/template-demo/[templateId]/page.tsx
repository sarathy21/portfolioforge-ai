import { notFound } from 'next/navigation'
import TemplateFactory from '@/components/portfolio/TemplateFactory'
import { makeDemoPortfolio } from '@/lib/demo-portfolio'
import { CATEGORY_3D, PORTFOLIO_TEMPLATES } from '@/lib/portfolio-templates'
import { DEFAULT_TEMPLATE_MODE, isTemplateId } from '@/lib/template-ids'

export const metadata = { title: 'Template demo', robots: { index: false } }

/** A full-page live demo of a 3D template with sample data. Public: there is nothing private on it. */
export default async function TemplateDemoPage({ params, searchParams }: { params: Promise<{ templateId: string }>; searchParams: Promise<{ mode?: string }> }) {
  const { templateId } = await params
  if (!isTemplateId(templateId) || PORTFOLIO_TEMPLATES.find((t) => t.id === templateId)?.category !== CATEGORY_3D) notFound()
  const { mode } = await searchParams
  const portfolio = makeDemoPortfolio(templateId, mode === 'light' || mode === 'dark' ? mode : DEFAULT_TEMPLATE_MODE[templateId])
  return <TemplateFactory portfolio={portfolio} preview live3d />
}
