'use client'

import { Button } from '@/components/ui/button'
import { ChevronRight, Sparkles } from 'lucide-react'
import { PORTFOLIO_TEMPLATES } from '@/lib/portfolio-templates'
import { recommendTemplate } from '@/lib/template-ids'
import { useDashboard } from '@/components/DashboardProvider'
import SubscribeButton from '@/components/templates/SubscribeButton'

interface TemplateStepProps {
  direction: string
  /** True when the resume has no work experience (student or fresher). */
  isEarlyCareer: boolean
  value: string
  onChange: (val: string) => void
  onBack: () => void
  onContinue: () => void
}

export default function TemplateStep({ direction, isEarlyCareer, value, onChange, onBack, onContinue }: TemplateStepProps) {
  const recommendedTemplate = recommendTemplate(direction, isEarlyCareer)
  const { lockedTemplates } = useDashboard()

  return (
    <div className="p-6 md:p-8 animate-in fade-in slide-in-from-right-4 duration-300 flex flex-col h-full">
      <div className="shrink-0">
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Select a template</h2>
        <p className="text-[13px] md:text-[14px] text-slate-500 mt-1">
          We&apos;ve highlighted the one that fits your profile best.
        </p>
      </div>

      <div role="radiogroup" aria-label="Templates" className="mt-8 space-y-4 flex-1 overflow-y-auto pr-2 pb-8">
        {PORTFOLIO_TEMPLATES.map((tpl) => {
          const isSelected = value === tpl.id
          const isRecommended = recommendedTemplate === tpl.id

          return (
            <button
              type="button"
              role="radio"
              aria-checked={isSelected}
              key={tpl.id}
              onClick={() => onChange(tpl.id)}
              className={`relative w-full text-left p-1 rounded-xl border-2 cursor-pointer transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${isSelected ? 'border-slate-900 bg-slate-50' : 'border-slate-100 hover:border-slate-200'}`}
            >
              {isRecommended && (
                <span className="absolute -top-3 right-4 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center shadow-sm">
                  <Sparkles className="w-3 h-3 mr-1" aria-hidden="true" /> Recommended
                </span>
              )}

              <span className="flex items-center p-3 gap-4">
                <span className="w-24 h-16 rounded-lg border border-slate-200 overflow-hidden shrink-0" aria-hidden="true">
                  {tpl.wireframe}
                </span>

                <span className="flex-1 min-w-0">
                  <span className="flex items-center justify-between mb-1">
                    <span className={`text-[14px] font-semibold truncate ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}>{tpl.name}</span>
                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${isSelected ? 'border-slate-900' : 'border-slate-300'}`}>
                      {isSelected && <span className="w-2 h-2 bg-slate-900 rounded-full" />}
                    </span>
                  </span>
                  <span className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider">{tpl.category}{tpl.tier === 'premium' && ' · Premium'}</span>
                  <span className="block text-[12px] text-slate-500 mt-1">{tpl.description}</span>
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="pt-4 mt-auto border-t border-slate-100 flex items-center justify-between shrink-0 bg-white z-10 pb-4 gap-3">
        <Button variant="ghost" onClick={onBack} className="h-11 md:h-9 text-[13px] text-slate-500 hidden md:flex">
          Back
        </Button>
        {lockedTemplates.includes(value) ? (
          <SubscribeButton className="w-full md:w-auto" />
        ) : (
          <Button onClick={onContinue} className="w-full md:w-auto h-11 md:h-9 bg-slate-950 text-white hover:bg-slate-900 shadow-sm px-6">
            Review & Create <ChevronRight className="w-4 h-4 ml-1.5" />
          </Button>
        )}
      </div>
    </div>
  )
}
