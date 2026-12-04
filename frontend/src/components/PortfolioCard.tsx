'use client'

import { Portfolio } from '@/types/portfolio'
import { normalizeTemplateId } from '@/lib/template-ids'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  MoreVertical, Edit2, ExternalLink, Globe, Lock, Trash2, RefreshCw
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import Link from 'next/link'
import { useState } from 'react'

interface PortfolioCardProps {
  portfolio: Portfolio
  onPublish: (id: string, publish: boolean) => Promise<void>
  onRegenerate: (id: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
  isLast?: boolean
}

export default function PortfolioCard({ portfolio, onPublish, onRegenerate, onDelete, isLast }: PortfolioCardProps) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [isRegenerating, setIsRegenerating] = useState(false)

  const handlePublishToggle = async () => {
    setIsPublishing(true)
    try {
      await onPublish(portfolio.id, !portfolio.is_published)
    } catch (error: any) {
      alert(error.message || 'Failed to publish portfolio.')
    } finally {
      setIsPublishing(false)
    }
  }

  const handleDelete = async () => {
    if (confirm('Delete portfolio? This action cannot be undone.')) {
      setIsDeleting(true)
      try {
        await onDelete(portfolio.id)
      } catch {
        setIsDeleting(false)
      }
    }
  }

  const handleRegenerate = async () => {
    if (confirm('Regenerate portfolio? AI regeneration may replace your current portfolio content and manual edits.')) {
      setIsRegenerating(true)
      try {
        await onRegenerate(portfolio.id)
      } finally {
        setIsRegenerating(false)
      }
    }
  }

  const title = portfolio.content?.specification?.candidateType 
    ? `${portfolio.content.specification.candidateType} Portfolio`
    : (portfolio.title || 'Untitled Portfolio')
    
  const date = new Date(portfolio.updated_at || portfolio.created_at || '').toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  })

  return (
    <div className={`flex flex-col sm:flex-row sm:items-center px-4 py-3 bg-[#FFFFFF] hover:bg-[#F8FAFC] transition-colors group ${!isLast ? 'border-b border-[#E7EAF0]' : ''}`}>
      
      {/* Portfolio Info */}
      <div className="w-full sm:w-[40%] flex flex-col justify-center pr-4">
        <h3 className="text-[14px] font-medium text-slate-900 capitalize truncate" title={title}>{title}</h3>
        <p className="text-[12px] text-slate-500 mt-0.5 truncate">/p/{portfolio.slug}</p>
      </div>
      
      {/* Template */}
      <div className="hidden sm:flex w-[20%] items-center text-[13px] text-[#667085] capitalize">
        {normalizeTemplateId(portfolio.template)}
      </div>

      {/* Status */}
      <div className="hidden sm:flex w-[15%] items-center">
        {portfolio.is_published ? (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#047857] bg-[#ECFDF5] px-2 py-0.5 rounded-full border border-transparent">
            <Globe className="w-3 h-3" /> Published
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#667085] bg-[#F7F8FA] px-2 py-0.5 rounded-full border border-transparent">
            <Lock className="w-3 h-3" /> Draft
          </span>
        )}
      </div>

      {/* Updated Date */}
      <div className="hidden sm:flex w-[15%] items-center text-[12px] text-[#98A2B3]">
        {date}
      </div>
      
      {/* Actions */}
      <div className="w-full sm:w-[10%] flex items-center justify-end gap-2 mt-3 sm:mt-0 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
        <Link 
          href={`/dashboard/editor/${portfolio.id}`} 
          className="inline-flex items-center justify-center h-11 w-11 sm:h-8 sm:w-8 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
          title="Edit"
        >
          <Edit2 className="w-5 h-5 sm:w-4 sm:h-4" />
        </Link>
        <a 
          href={`/p/${portfolio.slug}`} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="inline-flex items-center justify-center h-11 w-11 sm:h-8 sm:w-8 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
          title="Preview"
        >
          <ExternalLink className="w-5 h-5 sm:w-4 sm:h-4" />
        </a>
        
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center justify-center h-11 w-11 sm:h-8 sm:w-8 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors focus-visible:outline-none">
            <MoreVertical className="w-5 h-5 sm:w-4 sm:h-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40 rounded-lg shadow-md border-slate-200">
            <DropdownMenuItem onClick={handlePublishToggle} disabled={isPublishing} className="text-[13px] cursor-pointer">
              {portfolio.is_published ? 'Unpublish' : 'Publish to web'}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleRegenerate} disabled={isRegenerating} className="text-[13px] cursor-pointer">
              Regenerate AI
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-[13px] text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer" onClick={handleDelete} disabled={isDeleting}>
              Delete portfolio
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
