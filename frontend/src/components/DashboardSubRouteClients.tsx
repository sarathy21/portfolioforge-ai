'use client'

import { useDashboard } from './DashboardProvider'
import PortfolioCard from './PortfolioCard'
import ResumeCard from './ResumeCard'
import { Button } from '@/components/ui/button'
import { Briefcase, FileText, Plus, UploadCloud } from 'lucide-react'

export function OpenCreateModalButton({ label, icon = 'plus' }: { label: string; icon?: 'plus' | 'upload' }) {
  const { setCreateDialogOpen } = useDashboard()
  return (
    <Button onClick={() => setCreateDialogOpen(true)} className="h-9 px-4 bg-slate-950 hover:bg-slate-900 text-white shadow-sm">
      {icon === 'upload' ? <UploadCloud className="w-4 h-4 mr-1.5" /> : <Plus className="w-4 h-4 mr-1.5" />}
      {label}
    </Button>
  )
}

export function DashboardPortfoliosPageClient() {
  const { portfolios, handlePublish, handleRegenerate, handleDeletePortfolio, setCreateDialogOpen } = useDashboard()

  if (portfolios.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-16 bg-[#FFFFFF] border border-[#E7EAF0] rounded-xl border-dashed">
        <div className="w-12 h-12 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-4">
          <Briefcase className="w-6 h-6" />
        </div>
        <p className="text-[15px] font-semibold text-[#172033] mb-1">No portfolios yet.</p>
        <p className="text-[13px] text-[#667085] mb-6 text-center max-w-sm">Create your first portfolio from an analyzed resume.</p>
        <Button onClick={() => setCreateDialogOpen(true)} className="h-9 px-4 text-[13px] bg-[#4F46E5] text-white hover:bg-[#4338CA] shadow-sm rounded-lg transition-all">
          Create your first portfolio
        </Button>
      </div>
    )
  }

  return (
    <div className="bg-[#FFFFFF] border border-[#E7EAF0] rounded-xl shadow-[0_1px_3px_rgba(16,24,40,0.02)] overflow-hidden flex flex-col">
      <div className="hidden sm:flex items-center px-4 py-2 border-b border-[#E7EAF0] bg-[#F7F8FA] text-[11px] font-semibold text-[#667085] uppercase tracking-wider">
        <div className="w-[40%]">Portfolio</div>
        <div className="w-[20%]">Template</div>
        <div className="w-[15%]">Status</div>
        <div className="w-[15%]">Updated</div>
        <div className="w-[10%] text-right">Actions</div>
      </div>
      {portfolios.map((portfolio, index) => (
        <PortfolioCard 
          key={portfolio.id}
          portfolio={portfolio}
          onPublish={handlePublish}
          onRegenerate={handleRegenerate}
          onDelete={handleDeletePortfolio}
          isLast={index === portfolios.length - 1}
        />
      ))}
    </div>
  )
}

export function DashboardResumesPageClient() {
  const { resumes, handleCreateFromResume, handleDeleteResume, setCreateDialogOpen } = useDashboard()

  if (resumes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-16 bg-[#FFFFFF] border border-[#E7EAF0] rounded-xl border-dashed">
        <div className="w-12 h-12 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-4">
          <FileText className="w-6 h-6" />
        </div>
        <p className="text-[15px] font-semibold text-[#172033] mb-1">No resumes uploaded yet.</p>
        <p className="text-[13px] text-[#667085] mb-6 text-center max-w-sm">Upload your resume to start generating intelligent portfolios.</p>
        <Button onClick={() => setCreateDialogOpen(true)} className="h-9 px-4 text-[13px] bg-[#4F46E5] text-white hover:bg-[#4338CA] shadow-sm rounded-lg transition-all">
          Upload a resume
        </Button>
      </div>
    )
  }

  return (
    <div className="bg-[#FFFFFF] border border-[#E7EAF0] rounded-xl shadow-[0_1px_3px_rgba(16,24,40,0.02)] overflow-hidden flex flex-col">
      <div className="hidden sm:flex items-center px-4 py-2 border-b border-[#E7EAF0] bg-[#F7F8FA] text-[11px] font-semibold text-[#667085] uppercase tracking-wider">
        <div className="flex-1">Filename</div>
        <div className="w-[20%]">Status</div>
        <div className="w-[20%]">Uploaded</div>
        <div className="w-[15%] text-right">Actions</div>
      </div>
      {resumes.map((resume, index) => (
        <ResumeCard 
          key={resume.id}
          resume={resume}
          onCreatePortfolio={handleCreateFromResume}
          onDelete={handleDeleteResume}
          isLast={index === resumes.length - 1}
        />
      ))}
    </div>
  )
}
