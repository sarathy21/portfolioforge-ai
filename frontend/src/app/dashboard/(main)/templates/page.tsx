import PageHeader from '@/components/app/design/PageHeader'
import BillingBar from '@/components/templates/BillingBar'
import TemplatesGallery from '@/components/templates/TemplatesGallery'

export const metadata = { title: 'Templates' }

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const justPaid = (await searchParams).checkout === 'done'
  return (
    <div className="space-y-6">
      <PageHeader title="Templates" subtitle="Switch any time; your content stays." />
      <BillingBar justPaid={justPaid} />
      <TemplatesGallery />
    </div>
  )
}
