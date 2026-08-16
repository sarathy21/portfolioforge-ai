'use client'

import { useState } from 'react'
import { API_BASE_URL } from '@/config/api'
import { Sparkles, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Textarea } from '@/components/ui/textarea'
import { CopilotActionType, CopilotTarget, CopilotResult } from '@/types/copilot'

interface CopilotSheetProps {
  portfolioId: string
  token: string
  open: boolean
  onOpenChange: (open: boolean) => void
  target: CopilotTarget
  currentContent: string
  onApply: (suggested: string) => void
}

const ACTION_SUGGESTIONS: Record<string, { label: string, action: CopilotActionType }[]> = {
  summary: [
    { label: 'Improve summary', action: 'rewrite' },
    { label: 'Make concise', action: 'concise' },
    { label: 'Make more professional', action: 'professional' },
    { label: 'Make more technical', action: 'technical' },
  ],
  headline: [
    { label: 'Make more impactful', action: 'rewrite' },
    { label: 'Make more technical', action: 'technical' },
    { label: 'Make concise', action: 'concise' },
  ],
  project: [
    { label: 'Improve description', action: 'rewrite' },
    { label: 'Make concise', action: 'concise' },
    { label: 'Highlight technical contribution', action: 'technical' },
  ],
  portfolio: [
    { label: 'Audit my portfolio', action: 'audit' },
  ]
}

export default function CopilotSheet({
  portfolioId,
  token,
  open,
  onOpenChange,
  target,
  currentContent,
  onApply
}: CopilotSheetProps) {
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<CopilotResult | null>(null)
  const [customInstruction, setCustomInstruction] = useState('')

  const suggestions = ACTION_SUGGESTIONS[target] || ACTION_SUGGESTIONS['summary']

  const handleGenerate = async (action: CopilotActionType, instruction?: string) => {
    if (!token) {
      setError('Your session has expired. Please sign in again.')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch(`${API_BASE_URL}/api/portfolios/${portfolioId}/copilot`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          action,
          target,
          currentContent,
          instruction: instruction || ''
        })
      })

      if (!res.ok) {
        if (res.status === 401) throw new Error('Your session has expired. Please sign in again.')
        if (res.status === 403) throw new Error("You don't have permission to edit this portfolio.")
        if (res.status === 429) throw new Error('AI service is temporarily busy. Please try again.')
        if (res.status === 422) throw new Error('The AI returned an invalid suggestion. Please try again.')
        if (res.status === 504) throw new Error('Unable to reach the AI service. Check your connection and try again.')
        
        throw new Error('The AI service is temporarily unavailable. Please try again.')
      }

      const data = await res.json()
      setResult(data.result)
    } catch (err: unknown) {
      setError((err as Error).message || 'Couldn\'t generate a suggestion.')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = () => {
    if (result?.suggested) {
      onApply(result.suggested)
      onOpenChange(false)
      // reset state for next open
      setTimeout(() => setResult(null), 300)
    }
  }

  return (
    <Sheet open={open} onOpenChange={(val) => {
      onOpenChange(val)
      if (!val) setTimeout(() => setResult(null), 300) // reset on close
    }}>
      <SheetContent className="w-full sm:max-w-md bg-[#FFFFFF] border-l border-[#E7EAF0] p-0 flex flex-col sm:w-[400px]">
        
        <SheetHeader className="p-4 border-b border-[#E7EAF0] flex flex-row items-center justify-between space-y-0">
          <SheetTitle className="flex items-center gap-2 text-sm font-semibold text-[#172033]">
            <Sparkles className="w-4 h-4 text-[#4F46E5]" />
            Portfolio Copilot
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          
          {!result && !loading && (
            <>
              <div className="space-y-3">
                <h4 className="text-[11px] font-bold text-[#98A2B3] uppercase tracking-wider">Quick actions</h4>
                <div className="flex flex-col gap-2">
                  {suggestions.map((sug, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleGenerate(sug.action)}
                      className="text-left px-3 py-2.5 text-[13px] bg-[#FFFFFF] hover:bg-[#F7F8FA] text-[#172033] rounded-lg transition-colors border border-[#E7EAF0]"
                    >
                      ✦ {sug.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="w-full h-px bg-[#E7EAF0]" />

              <div className="space-y-3">
                <h4 className="text-[11px] font-bold text-[#98A2B3] uppercase tracking-wider">Ask Copilot</h4>
                <div className="relative">
                  <Textarea
                    placeholder="e.g., Make this sound more confident..."
                    className="resize-none min-h-[100px] text-[13px] bg-[#FFFFFF] border-[#E7EAF0] focus-visible:ring-[#4F46E5] text-[#172033] shadow-none"
                    value={customInstruction}
                    onChange={(e) => setCustomInstruction(e.target.value)}
                  />
                  <Button 
                    size="sm"
                    disabled={!customInstruction.trim()}
                    onClick={() => handleGenerate('custom', customInstruction)}
                    className="absolute bottom-2 right-2 bg-[#4F46E5] hover:bg-[#4338CA] text-white h-7 px-3 text-xs shadow-sm"
                  >
                    Generate
                  </Button>
                </div>
              </div>
            </>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Loader2 className="w-6 h-6 text-[#4F46E5] animate-spin" />
              <p className="text-[13px] text-[#667085] animate-pulse">✨ Thinking about this section...</p>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center py-12 space-y-4 text-center">
              <AlertCircle className="w-8 h-8 text-rose-500 opacity-80" />
              <p className="text-sm text-slate-700">{error}</p>
              <Button variant="outline" size="sm" onClick={() => setError(null)}>
                Try again
              </Button>
            </div>
          )}

          {result && !loading && result.type === 'rewrite' && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              
              <div className="space-y-2">
                <h4 className="text-[10px] font-bold text-[#98A2B3] uppercase tracking-wider">Current</h4>
                <div className="p-3 bg-[#F7F8FA] border border-[#E7EAF0] rounded-lg text-[13px] text-[#667085] line-through decoration-[#98A2B3]">
                  {currentContent || <span className="italic opacity-50">Empty</span>}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-[10px] font-bold text-[#4F46E5] uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Suggested
                </h4>
                <div className="p-3 bg-[#F1F5FF] border border-[#E0E7FF] rounded-lg text-[13px] text-[#172033] font-medium">
                  {result.suggested}
                </div>
              </div>

              {result.reason && (
                <p className="text-[12px] text-[#667085] italic bg-[#FFFFFF] p-2 rounded border border-[#E7EAF0]">
                  <span className="font-semibold not-italic">Note:</span> {result.reason}
                </p>
              )}

              <div className="flex gap-2 pt-4">
                <Button 
                  variant="outline" 
                  className="flex-1 border-[#DDE1E8] text-[#344054] hover:bg-[#F7F8FA]"
                  onClick={() => setResult(null)}
                >
                  Reject
                </Button>
                <Button 
                  className="flex-1 bg-[#4F46E5] hover:bg-[#4338CA] text-white shadow-sm"
                  onClick={handleApply}
                >
                  Apply
                </Button>
              </div>
            </div>
          )}

          {result && !loading && result.type === 'audit' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              
              <div>
                <h3 className="text-sm font-semibold text-[#172033] mb-2">Portfolio Health</h3>
                <div className="space-y-2">
                  {result.issues && result.issues.length > 0 ? (
                    result.issues.map((issue, idx) => (
                      <div key={idx} className="p-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-lg flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[13px] font-medium text-[#172033] capitalize mb-1">{issue.section} Issue</p>
                          <p className="text-[12px] text-[#667085] leading-relaxed mb-2">{issue.issue}</p>
                          <p className="text-[12px] font-medium text-[#B91C1C] bg-[#FEE2E2] px-2 py-1 rounded inline-block">
                            {issue.recommendation}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 bg-[#ECFDF5] border border-[#A7F3D0] rounded-lg flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-[#10B981]" />
                      <p className="text-[13px] text-[#065F46] font-medium">Your portfolio looks great! No major issues found.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E7EAF0]">
                <Button 
                  variant="outline" 
                  className="w-full border-[#DDE1E8] text-[#344054] hover:bg-[#F7F8FA]"
                  onClick={() => setResult(null)}
                >
                  Close Audit
                </Button>
              </div>
            </div>
          )}

        </div>
      </SheetContent>
    </Sheet>
  )
}
