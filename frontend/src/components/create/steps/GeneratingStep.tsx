'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { createClient } from '@/utils/supabase/client'
import { API_BASE_URL } from '@/config/api'
import { Loader2, ArrowRight, ShieldCheck, PaintRoller, Sparkles, AlertCircle } from 'lucide-react'

interface GeneratingStepProps {
  resumeId: string
  template: string
  direction: string
  analysisCounts?: {
    skills: number
    projects: number
    education: number
    experience: number
  }
  onClose: () => void
}

export default function GeneratingStep({ resumeId, template, direction, analysisCounts, onClose }: GeneratingStepProps) {
  const router = useRouter()
  const [status, setStatus] = useState<'confirm' | 'generating' | 'success' | 'error'>('confirm')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [portfolioId, setPortfolioId] = useState<string | null>(null)

  const handleGenerate = async () => {
    setStatus('generating')
    setErrorMsg(null)

    try {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()

      const response = await fetch(`${API_BASE_URL}/api/portfolios/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({ resumeId, template, direction })
      })

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.error || 'Generation failed')
      }

      const data = await response.json()
      setPortfolioId(data.portfolio.id)
      setStatus('success')
      
    } catch (err: any) {
      setErrorMsg(err.message || 'Unknown error occurred')
      setStatus('error')
    }
  }

  const handleOpenEditor = () => {
    if (portfolioId) {
      router.push(`/dashboard/editor/${portfolioId}`)
      onClose()
    }
  }

  const formatTemplateName = (t: string) => t.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')
  const formatDirection = (d: string) => d.charAt(0).toUpperCase() + d.slice(1)

  if (status === 'confirm') {
    return (
      <div className="p-6 md:p-8 animate-in fade-in slide-in-from-right-4 duration-300 flex flex-col h-full">
        <div className="shrink-0">
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Ready to create</h2>
          <p className="text-[13px] md:text-[14px] text-slate-500 mt-1">Review your choices before we generate the portfolio.</p>
        </div>

        <div className="mt-8 space-y-4 flex-1 overflow-y-auto pr-2 pb-8">
          
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-4">
            
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-slate-400 mt-0.5" />
              <div>
                <p className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">Profile</p>
                <p className="text-[13px] font-medium text-slate-900 mt-0.5">
                  {analysisCounts ? (
                    [
                      analysisCounts.skills > 0 ? `${analysisCounts.skills} skills` : null,
                      analysisCounts.projects > 0 ? `${analysisCounts.projects} projects` : null,
                      analysisCounts.experience > 0 ? `${analysisCounts.experience} roles` : null,
                    ].filter(Boolean).join(' • ')
                  ) : 'Resume Analysis'}
                </p>
              </div>
            </div>
            
            <div className="h-px bg-slate-200 w-full" />

            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-slate-400 mt-0.5" />
              <div>
                <p className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">Direction</p>
                <p className="text-[13px] font-medium text-slate-900 mt-0.5">{formatDirection(direction)} focus</p>
              </div>
            </div>

            <div className="h-px bg-slate-200 w-full" />

            <div className="flex items-start gap-3">
              <PaintRoller className="w-5 h-5 text-slate-400 mt-0.5" />
              <div>
                <p className="text-[12px] font-semibold text-slate-500 uppercase tracking-wider">Design</p>
                <p className="text-[13px] font-medium text-slate-900 mt-0.5">{formatTemplateName(template)} template</p>
              </div>
            </div>

          </div>
        </div>

        <div className="pt-4 mt-auto border-t border-slate-100 flex justify-end shrink-0 bg-white z-10 pb-4">
          <Button onClick={handleGenerate} className="w-full md:w-auto h-11 md:h-9 bg-slate-950 text-white hover:bg-slate-900 shadow-sm px-6">
            Create portfolio <ArrowRight className="w-4 h-4 ml-1.5" />
          </Button>
        </div>
      </div>
    )
  }

  if (status === 'generating') {
    return (
      <div className="p-6 md:p-12 flex flex-col items-center justify-center min-h-[400px] animate-in fade-in duration-300">
        <div className="relative mb-8">
          <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center border border-slate-800 relative z-10 shadow-lg">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          </div>
          <div className="absolute inset-0 border-4 border-slate-200 rounded-full animate-ping opacity-50" />
        </div>

        <h3 className="text-[16px] font-semibold text-slate-900">Creating your portfolio...</h3>
        <p className="text-[13px] text-slate-500 mt-2 text-center max-w-[250px]">
          Structuring your profile, applying {formatDirection(direction).toLowerCase()} aesthetics, and generating semantic code.
        </p>
      </div>
    )
  }

  if (status === 'success') {
    return (
      <div className="p-6 md:p-12 flex flex-col items-center justify-center min-h-[400px] animate-in zoom-in-95 duration-300 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <ShieldCheck className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">Your portfolio is ready</h3>
        <p className="text-[13px] text-slate-500 mt-2 mb-8 max-w-[280px]">
          We've successfully generated your portfolio using the {formatTemplateName(template)} design system.
        </p>
        <Button onClick={handleOpenEditor} className="w-full max-w-[200px] h-11 md:h-10 bg-slate-950 text-white hover:bg-slate-900 shadow-sm">
          Open Visual Editor
        </Button>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="p-6 md:p-12 flex flex-col items-center justify-center min-h-[400px] animate-in fade-in duration-300 text-center">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-6 border border-red-100">
          <AlertCircle className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">Something went wrong</h3>
        <p className="text-[13px] text-slate-500 mt-2 mb-6 max-w-[280px]">
          We encountered an error while creating your portfolio.
        </p>
        
        <div className="bg-red-50/50 border border-red-100 rounded p-3 mb-8 w-full max-w-[300px] text-left">
          <p className="text-[11px] font-medium text-red-800">Error Details:</p>
          <p className="text-[11px] text-red-600 mt-1 line-clamp-3">{errorMsg}</p>
        </div>

        <Button variant="outline" onClick={() => setStatus('confirm')} className="w-full max-w-[200px] h-10">
          Try Again
        </Button>
      </div>
    )
  }

  return null
}
