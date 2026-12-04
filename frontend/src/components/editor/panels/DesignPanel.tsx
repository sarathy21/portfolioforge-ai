'use client'

import { Portfolio } from '@/types/portfolio'
import { Label } from '@/components/ui/label'
import { PORTFOLIO_TEMPLATES } from '@/lib/portfolio-templates'
import { normalizeTemplateId } from '@/lib/template-ids'
import { CheckCircle2 } from 'lucide-react'

interface PanelProps {
  portfolio: Portfolio
  updatePortfolio: (updater: (prev: Portfolio) => Portfolio) => void
}

const ACCENTS = ['purple', 'blue', 'emerald', 'orange', 'rose', 'neutral']

export default function DesignPanel({ portfolio, updatePortfolio }: PanelProps) {
  const { specification } = portfolio.content
  const theme = specification.theme

  const updateSpec = (key: string, value: string) => {
    updatePortfolio(prev => {
      const next = { ...prev }
      if (key === 'template') {
        next.content.specification.template = value as any
        next.template = value as any // also update top-level template for renderer mapping
      } else if (key === 'mode') {
        next.content.specification.theme.mode = value as any
      } else if (key === 'accent') {
        next.content.specification.theme.accent = value as any
      }
      return next
    })
  }

  return (
    <div className="space-y-8 pt-2">
      {/* TEMPLATE GALLERY */}
      <div className="space-y-4">
        <div>
          <Label className="text-[14px] font-semibold text-[#172033]">Template Gallery</Label>
          <p className="text-[12px] text-[#667085] mt-1 leading-relaxed">Switching templates perfectly preserves your content.</p>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
          {PORTFOLIO_TEMPLATES.map(t => {
            // Old portfolios may still store a legacy id; highlight the template it now renders as.
            const isSelected = normalizeTemplateId(specification.template) === t.id
            return (
              <button
                key={t.id}
                onClick={() => updateSpec('template', t.id)}
                className={`relative w-full text-left rounded-xl overflow-hidden transition-all duration-200 border-2 ${
                  isSelected 
                    ? 'border-[#4F46E5] ring-2 ring-[#4F46E5]/10 shadow-sm' 
                    : 'border-transparent bg-[#FFFFFF] hover:border-[#DDE1E8] shadow-[0_1px_3px_rgba(16,24,40,0.02)] hover:shadow-md'
                }`}
              >
                {/* Visual Wireframe Container */}
                <div className="h-32 w-full bg-gray-50 border-b border-gray-100 overflow-hidden relative">
                  {t.wireframe}
                  
                  {isSelected && (
                    <div className="absolute top-2 right-2 bg-[#4F46E5] text-white p-1 rounded-full shadow-sm">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                </div>
                
                {/* Text Metadata */}
                <div className={`p-4 ${isSelected ? 'bg-[#EEF2FF]' : 'bg-[#FFFFFF] border-t border-[#E7EAF0]'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-[#172033]">{t.name}</h4>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#98A2B3] bg-[#F5F6F8] px-2 py-0.5 rounded-sm border border-[#E7EAF0]">
                      {t.category}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#667085] leading-relaxed">
                    {t.description}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>
      
      <div className="h-px w-full bg-[#E7EAF0]" />

      <div className="space-y-3">
        <Label className="text-[13px] text-[#172033]">Theme Mode</Label>
        <div className="flex gap-2">
          <button
            onClick={() => updateSpec('mode', 'light')}
            className={`flex-1 p-3 text-center border rounded-lg transition-all text-[13px] font-medium shadow-[0_1px_2px_rgba(16,24,40,0.02)] ${
              theme.mode === 'light' ? 'border-[#4F46E5] ring-1 ring-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-[#E7EAF0] bg-[#FFFFFF] text-[#344054] hover:bg-[#F7F8FA]'
            }`}
          >
            Light
          </button>
          <button
            onClick={() => updateSpec('mode', 'dark')}
            className={`flex-1 p-3 text-center border rounded-lg transition-all text-[13px] font-medium shadow-[0_1px_2px_rgba(16,24,40,0.02)] ${
              theme.mode === 'dark' ? 'border-[#4F46E5] ring-1 ring-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-[#E7EAF0] bg-[#FFFFFF] text-[#344054] hover:bg-[#F7F8FA]'
            }`}
          >
            Dark
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-[13px] text-[#172033]">Theme Accent</Label>
        <div className="grid grid-cols-3 gap-2">
          {ACCENTS.map(accent => (
            <button
              key={accent}
              onClick={() => updateSpec('accent', accent)}
              className={`capitalize p-2 text-center text-[12px] font-medium border rounded-md transition-all shadow-[0_1px_2px_rgba(16,24,40,0.02)] ${
                theme.accent === accent ? 'border-[#4F46E5] ring-1 ring-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-[#E7EAF0] bg-[#FFFFFF] text-[#344054] hover:bg-[#F7F8FA]'
              }`}
            >
              {accent}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
