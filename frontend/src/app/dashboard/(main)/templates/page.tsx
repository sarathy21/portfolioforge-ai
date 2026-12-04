import PageHeader from '@/components/app/design/PageHeader'
import TemplatesGallery from '@/components/templates/TemplatesGallery'

export const metadata = { title: 'Templates' }

export default function TemplatesPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Templates" subtitle="All templates are free. Switch any time; your content stays." />
      <TemplatesGallery />
    </div>
  )
}
