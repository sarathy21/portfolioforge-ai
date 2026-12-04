import { notFound } from 'next/navigation'
import TemplatePreview from '@/components/templates/TemplatePreview'
import { isTemplateId } from '@/lib/template-ids'

export default async function TemplatePreviewPage({ params }: { params: Promise<{ templateId: string }> }) {
  const { templateId } = await params
  if (!isTemplateId(templateId)) notFound()
  return <TemplatePreview templateId={templateId} />
}
