import PageHeader from '@/components/app/design/PageHeader'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { DashboardPortfoliosPageClient } from '@/components/DashboardSubRouteClients'

export default function PortfoliosPage() {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Portfolios"
        subtitle="Manage and publish your portfolio sites."
        action={
          <Button className="h-9 px-4 bg-slate-950 hover:bg-slate-900 text-white shadow-sm">
            <Plus className="w-4 h-4 mr-1.5" /> New Portfolio
          </Button>
        }
      />
      
      <DashboardPortfoliosPageClient />
    </div>
  )
}







