import PageHeader from '@/components/app/design/PageHeader'
import { DashboardResumesPageClient, OpenCreateModalButton } from '@/components/DashboardSubRouteClients'

export default function ResumesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Resumes"
        subtitle="Manage your analyzed resumes."
        action={<OpenCreateModalButton label="Upload Resume" icon="upload" />}
      />

      <DashboardResumesPageClient />
    </div>
  )
}
