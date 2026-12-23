import { notFound } from 'next/navigation'
import BillingBar from '@/components/templates/BillingBar'
import TemplatePreview from '@/components/templates/TemplatePreview'
import { PREMIUM_TEMPLATE_IDS, isTemplateId } from '@/lib/template-ids'

export default async function TemplatePreviewPage({ params }: { params: Promise<{ templateId: string }> }) {
  const { templateId } = await params
  if (!isTemplateId(templateId)) notFound()
  const preview = <TemplatePreview templateId={templateId} />
  if (!PREMIUM_TEMPLATE_IDS.includes(templateId)) return preview
  return (
    <div className="space-y-4">
      <BillingBar />
      {preview}
    </div>
  )
}
