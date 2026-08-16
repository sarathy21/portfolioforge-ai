'use client'

import { useDashboard } from './DashboardProvider'
import PortfolioCard from './PortfolioCard'
import ResumeCard from './ResumeCard'
import { Button } from '@/components/ui/button'
import { Briefcase, FileText } from 'lucide-react'

export function DashboardOverviewPortfolios() {
  const { portfolios, handlePublish, handleRegenerate, handleDeletePortfolio, setCreateDialogOpen } = useDashboard()

  if (portfolios.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-[#FFFFFF] border border-[#E7EAF0] rounded-xl border-dashed">
        <div className="w-10 h-10 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-4">
          <Briefcase className="w-5 h-5" />
        </div>
        <p className="text-[14px] font-semibold text-[#172033] mb-1">No portfolios yet.</p>
        <p className="text-[13px] text-[#667085] mb-5 text-center max-w-sm">Create your first portfolio from an analyzed resume.</p>
        <Button onClick={() => setCreateDialogOpen(true)} className="h-9 px-4 text-[13px] bg-[#4F46E5] text-white hover:bg-[#4338CA] shadow-sm transition-all rounded-lg">
          Create portfolio
        </Button>
      </div>
    )
  }

  return (
    <div className="bg-[#FFFFFF] border border-[#E7EAF0] rounded-xl shadow-[0_1px_3px_rgba(16,24,40,0.02)] overflow-hidden flex flex-col">
      {portfolios.slice(0, 5).map((portfolio, index) => (
        <PortfolioCard 
          key={portfolio.id}
          portfolio={portfolio}
          onPublish={handlePublish}
          onRegenerate={handleRegenerate}
          onDelete={handleDeletePortfolio}
          isLast={index === Math.min(portfolios.length, 5) - 1}
        />
      ))}
    </div>
  )
}

export function DashboardOverviewResumes() {
  const { resumes, handleCreateFromResume, handleDeleteResume } = useDashboard()

  if (resumes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-[#FFFFFF] border border-[#E7EAF0] rounded-xl border-dashed">
        <div className="w-10 h-10 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-4">
          <FileText className="w-5 h-5" />
        </div>
        <p className="text-[14px] font-semibold text-[#172033] mb-1">No resumes uploaded yet.</p>
        <p className="text-[13px] text-[#667085] mb-5 text-center max-w-sm">Upload your resume to start generating intelligent portfolios.</p>
      </div>
    )
  }

  return (
    <div className="bg-[#FFFFFF] border border-[#E7EAF0] rounded-xl shadow-[0_1px_3px_rgba(16,24,40,0.02)] overflow-hidden flex flex-col">
      {resumes.slice(0, 5).map((resume, index) => (
        <ResumeCard 
          key={resume.id}
          resume={resume}
          onCreatePortfolio={handleCreateFromResume}
          onDelete={handleDeleteResume}
          isLast={index === Math.min(resumes.length, 5) - 1}
        />
      ))}
    </div>
  )
}
