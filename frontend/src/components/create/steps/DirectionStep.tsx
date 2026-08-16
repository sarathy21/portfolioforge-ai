'use client'

import { Button } from '@/components/ui/button'
import { Code2, Palette, Briefcase, ChevronRight } from 'lucide-react'

interface DirectionStepProps {
  value: string
  onChange: (val: string) => void
  onContinue: () => void
}

export default function DirectionStep({ value, onChange, onContinue }: DirectionStepProps) {
  const directions = [
    {
      id: 'technical',
      title: 'Technical',
      description: 'For developers who want to emphasize engineering, technology, architecture, and complex projects.',
      icon: <Code2 className="w-5 h-5" />,
      color: 'text-blue-600',
      bg: 'bg-blue-50'
    },
    {
      id: 'creative',
      title: 'Creative',
      description: 'For profiles where projects, UI/UX, and visual presentation should take the absolute lead.',
      icon: <Palette className="w-5 h-5" />,
      color: 'text-purple-600',
      bg: 'bg-purple-50'
    },
    {
      id: 'professional',
      title: 'Professional',
      description: 'For candidates who want to emphasize experience, education, credentials, and professional credibility.',
      icon: <Briefcase className="w-5 h-5" />,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50'
    }
  ]

  return (
    <div className="p-6 md:p-8 animate-in fade-in slide-in-from-right-4 duration-300 flex flex-col h-full">
      <div className="shrink-0">
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">How should it feel?</h2>
        <p className="text-[13px] md:text-[14px] text-slate-500 mt-1">Choose the emphasis that best represents your profile.</p>
      </div>

      <div className="mt-8 space-y-3 flex-1 overflow-y-auto pr-2 pb-8">
        {directions.map((dir) => {
          const isSelected = value === dir.id
          
          return (
            <div 
              key={dir.id}
              onClick={() => onChange(dir.id)}
              className={`p-4 md:p-5 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-4 ${isSelected ? 'border-slate-900 bg-slate-50' : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/50'}`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? dir.bg : 'bg-slate-100'} ${isSelected ? dir.color : 'text-slate-500'}`}>
                {dir.icon}
              </div>
              <div className="flex-1 pt-0.5">
                <div className="flex items-center justify-between">
                  <h3 className={`text-[15px] font-semibold ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}>{dir.title}</h3>
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? 'border-slate-900' : 'border-slate-300'}`}>
                    {isSelected && <div className="w-2 h-2 bg-slate-900 rounded-full" />}
                  </div>
                </div>
                <p className={`text-[13px] mt-1.5 leading-relaxed ${isSelected ? 'text-slate-600' : 'text-slate-500'}`}>
                  {dir.description}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="pt-4 mt-auto border-t border-slate-100 flex justify-end shrink-0 bg-white z-10 pb-4">
        <Button onClick={onContinue} className="w-full md:w-auto h-11 md:h-9 bg-slate-950 text-white hover:bg-slate-900 shadow-sm px-6">
          Continue to design <ChevronRight className="w-4 h-4 ml-1.5" />
        </Button>
      </div>
    </div>
  )
}
