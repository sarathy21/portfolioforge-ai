import PageHeader from '@/components/app/design/PageHeader'
import { DashboardPortfoliosPageClient, OpenCreateModalButton } from '@/components/DashboardSubRouteClients'

export default function PortfoliosPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Portfolios"
        subtitle="Manage and publish your portfolio sites."
        action={<OpenCreateModalButton label="New Portfolio" icon="plus" />}
      />

      <DashboardPortfoliosPageClient />
    </div>
  )
}
