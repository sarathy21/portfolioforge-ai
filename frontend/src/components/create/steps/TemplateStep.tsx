'use client'

import { Button } from '@/components/ui/button'
import { ChevronRight, Sparkles } from 'lucide-react'

interface TemplateStepProps {
  direction: string
  value: string
  onChange: (val: string) => void
  onBack: () => void
  onContinue: () => void
}

export default function TemplateStep({ direction, value, onChange, onBack, onContinue }: TemplateStepProps) {
  
  // Recommend a template based on direction
  const getRecommendation = () => {
    if (direction === 'technical') return 'modern-developer'
    if (direction === 'creative') return 'minimal'
    return 'professional'
  }

  const recommendedTemplate = getRecommendation()

  // Make sure the active value defaults to the recommendation if it hasn't been explicitly changed yet
  // We handle this loosely, but let's just highlight the recommended one.

  const templates = [
    {
      id: 'modern-developer',
      name: 'Modern Developer',
      category: 'Technical / Creative',
      description: 'Asymmetric, high-contrast, designed for impact.',
      previewClass: 'bg-slate-900 border-slate-800'
    },
    {
      id: 'professional',
      name: 'Professional',
      category: 'Corporate / Clean',
      description: 'Structured, trustworthy, optimized for readability.',
      previewClass: 'bg-slate-100 border-slate-200'
    },
    {
      id: 'minimal',
      name: 'Minimal',
      category: 'Creative / Editorial',
      description: 'Stark, monochrome, typography-driven.',
      previewClass: 'bg-white border-slate-200'
    }
  ]

  return (
    <div className="p-6 md:p-8 animate-in fade-in slide-in-from-right-4 duration-300 flex flex-col h-full">
      <div className="shrink-0">
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Select a template</h2>
        <p className="text-[13px] md:text-[14px] text-slate-500 mt-1">Based on your direction, we've highlighted a recommendation.</p>
      </div>

      <div className="mt-8 space-y-4 flex-1 overflow-y-auto pr-2 pb-8">
        {templates.map((tpl) => {
          const isSelected = value === tpl.id
          const isRecommended = recommendedTemplate === tpl.id
          
          return (
            <div 
              key={tpl.id}
              onClick={() => onChange(tpl.id)}
              className={`relative p-1 rounded-xl border-2 cursor-pointer transition-all ${isSelected ? 'border-slate-900 bg-slate-50' : 'border-slate-100 hover:border-slate-200'}`}
            >
              {isRecommended && (
                <div className="absolute -top-3 right-4 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center shadow-sm">
                  <Sparkles className="w-3 h-3 mr-1" /> Recommended
                </div>
              )}
              
              <div className="flex items-center p-3 gap-4">
                {/* Abstract Preview */}
                <div className={`w-16 h-16 rounded-lg border ${tpl.previewClass} flex items-center justify-center shrink-0`}>
                  <div className={`w-8 h-1 rounded-full ${tpl.id === 'modern-developer' ? 'bg-indigo-500' : 'bg-slate-300'}`} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className={`text-[14px] font-semibold truncate ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}>{tpl.name}</h3>
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${isSelected ? 'border-slate-900' : 'border-slate-300'}`}>
                      {isSelected && <div className="w-2 h-2 bg-slate-900 rounded-full" />}
                    </div>
                  </div>
                  <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">{tpl.category}</p>
                  <p className="text-[12px] text-slate-500 mt-1 truncate">{tpl.description}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="pt-4 mt-auto border-t border-slate-100 flex items-center justify-between shrink-0 bg-white z-10 pb-4 gap-3">
        <Button variant="ghost" onClick={onBack} className="h-11 md:h-9 text-[13px] text-slate-500 hidden md:flex">
          Back
        </Button>
        <Button onClick={onContinue} className="w-full md:w-auto h-11 md:h-9 bg-slate-950 text-white hover:bg-slate-900 shadow-sm px-6">
          Review & Create <ChevronRight className="w-4 h-4 ml-1.5" />
        </Button>
      </div>
    </div>
  )
}
