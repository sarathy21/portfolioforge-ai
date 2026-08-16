'use client'

import { Button } from '@/components/ui/button'
import { FileText, Trash2, CheckCircle2, Clock, XCircle, Play } from 'lucide-react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface ResumeCardProps {
  resume: any
  onCreatePortfolio: (resumeId: string) => void
  onDelete: (id: string) => Promise<void>
  isLast?: boolean
}

export default function ResumeCard({ resume, onCreatePortfolio, onDelete, isLast }: ResumeCardProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm('Delete this resume? Portfolios generated from this resume will remain.')) {
      setIsDeleting(true)
      try {
        await onDelete(resume.id)
      } catch {
        setIsDeleting(false)
      }
    }
  }

  const date = new Date(resume.created_at).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  })

  return (
    <div 
      onClick={() => router.push(`/dashboard/resumes/${resume.id}`)}
      className={`flex flex-col sm:flex-row sm:items-center px-4 py-3 bg-[#FFFFFF] hover:bg-[#F8FAFC] transition-colors group cursor-pointer ${!isLast ? 'border-b border-[#E7EAF0]' : ''}`}
    >
      
      {/* File Info */}
      <div className="flex-1 flex items-center gap-3 min-w-0 pr-4">
        <div className="w-8 h-8 rounded bg-[#EEF2FF] flex items-center justify-center shrink-0 text-[#4F46E5] transition-colors">
          <FileText className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-[14px] font-medium text-[#172033] truncate" title={resume.original_filename}>
            {resume.original_filename}
          </p>
        </div>
      </div>
      
      {/* Status */}
      <div className="hidden sm:flex w-[20%] items-center">
        {resume.status === 'analyzed' && (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#047857] bg-[#ECFDF5] px-2 py-0.5 rounded-full border border-transparent">
            <CheckCircle2 className="w-3 h-3" /> Analyzed
          </span>
        )}
        {resume.status === 'processing' && (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#B45309] bg-[#FFFBEB] px-2 py-0.5 rounded-full border border-transparent">
            <Clock className="w-3 h-3" /> Processing
          </span>
        )}
        {resume.status === 'failed' && (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#B91C1C] bg-[#FEF2F2] px-2 py-0.5 rounded-full border border-transparent">
            <XCircle className="w-3 h-3" /> Failed
          </span>
        )}
        {resume.status === 'uploaded' && (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1D4ED8] bg-[#EFF6FF] px-2 py-0.5 rounded-full border border-transparent">
            <FileText className="w-3 h-3" /> Uploaded
          </span>
        )}
      </div>

      {/* Date */}
      <div className="hidden sm:flex w-[20%] items-center text-[12px] text-[#98A2B3] font-mono">
        {date}
      </div>
      
      {/* Actions */}
      <div className="mt-3 sm:mt-0 w-full sm:w-[15%] flex items-center justify-end gap-1 shrink-0 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
        {resume.status === 'analyzed' && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={(e) => { e.stopPropagation(); onCreatePortfolio(resume.id) }} 
            className="h-11 sm:h-8 text-[13px] sm:text-[12px] font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 px-3 sm:px-2"
          >
            <Play className="w-4 h-4 sm:w-3.5 sm:h-3.5 mr-1.5" /> Create
          </Button>
        )}
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-11 w-11 sm:h-8 sm:w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md" 
          onClick={handleDelete} 
          disabled={isDeleting}
        >
          <Trash2 className="w-5 h-5 sm:w-4 sm:h-4" />
        </Button>
      </div>
    </div>
  )
}
