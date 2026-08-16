import PageHeader from '@/components/app/design/PageHeader'
import { Button } from '@/components/ui/button'
import { UploadCloud } from 'lucide-react'
import { DashboardResumesPageClient } from '@/components/DashboardSubRouteClients'

export default function ResumesPage() {
  return (
    <div className="space-y-6">
      <PageHeader 
        title="Resumes"
        subtitle="Manage your analyzed resumes."
        action={
          <Button className="h-9 px-4 bg-slate-950 hover:bg-slate-900 text-white shadow-sm">
            <UploadCloud className="w-4 h-4 mr-1.5" /> Upload Resume
          </Button>
        }
      />
      
      <DashboardResumesPageClient />
    </div>
  )
}
