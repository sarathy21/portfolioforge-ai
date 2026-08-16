'use client'

import { CheckCircle2 } from 'lucide-react'

export type CreationStep = 
  | 'source' 
  | 'analysis' 
  | 'review' 
  | 'direction' 
  | 'design' 
  | 'generating' 
  | 'success' 
  | 'error'

interface CreateProgressProps {
  currentStep: CreationStep
}

export default function CreateProgress({ currentStep }: CreateProgressProps) {
  const steps = [
    { id: 'source', label: 'Resume', idx: 0 },
    { id: 'analysis', label: 'Processing', idx: 1 },
    { id: 'review', label: 'Profile', idx: 2 },
    { id: 'direction', label: 'Direction', idx: 3 },
    { id: 'design', label: 'Design', idx: 4 },
    { id: 'generating', label: 'Create', idx: 5 }
  ]

  const getCurrentIndex = () => {
    if (currentStep === 'success' || currentStep === 'error') return 5
    const idx = steps.findIndex(s => s.id === currentStep)
    return idx >= 0 ? idx : 0
  }

  const currentIndex = getCurrentIndex()

  return (
    <div className="w-full md:w-[220px] bg-slate-50 border-b md:border-b-0 md:border-r border-slate-100 p-4 md:p-6 shrink-0 overflow-x-auto md:overflow-visible no-scrollbar">
      <h3 className="hidden md:block text-[13px] font-semibold text-slate-900 mb-6 tracking-tight uppercase">PortfolioForge</h3>
      
      {/* Desktop Vertical Layout */}
      <div className="hidden md:block space-y-6 relative before:absolute before:inset-0 before:ml-[9px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
        {steps.map((step, i) => {
          const isCompleted = currentIndex > i
          const isCurrent = currentIndex === i
          
          // Skip showing internal loading steps unless active
          if ((step.id === 'analysis' || step.id === 'generating') && !isCurrent && !isCompleted) return null
          
          return (
            <div key={step.id} className="relative flex items-center md:odd:flex-row-reverse group">
              <div className={`flex items-center justify-center w-5 h-5 rounded-full border-2 bg-white shrink-0 ${isCompleted || isCurrent ? 'border-slate-900' : 'border-slate-300'}`}>
                {isCompleted ? (
                  <CheckCircle2 className="w-3 h-3 text-slate-900" />
                ) : (
                  <div className={`w-1.5 h-1.5 rounded-full ${isCurrent ? 'bg-slate-900' : 'bg-transparent'}`} />
                )}
              </div>
              <div className={`ml-3 text-[12px] font-medium ${isCompleted || isCurrent ? 'text-slate-900' : 'text-slate-400'}`}>
                {step.label}
              </div>
            </div>
          )
        })}
      </div>

      {/* Mobile Horizontal Layout */}
      <div className="md:hidden flex items-center min-w-max space-x-6 relative before:absolute before:inset-0 before:mt-[9px] before:-translate-y-px before:w-full before:h-0.5 before:bg-slate-200">
        {steps.map((step, i) => {
          const isCompleted = currentIndex > i
          const isCurrent = currentIndex === i
          
          // Skip internal loading steps on mobile to save space
          if ((step.id === 'analysis' || step.id === 'generating') && !isCurrent && !isCompleted) return null
          
          return (
            <div key={step.id} className="relative flex flex-col items-center group">
              <div className={`flex items-center justify-center w-5 h-5 rounded-full border-2 bg-white shrink-0 z-10 ${isCompleted || isCurrent ? 'border-slate-900' : 'border-slate-300'}`}>
                {isCompleted ? (
                  <CheckCircle2 className="w-3 h-3 text-slate-900" />
                ) : (
                  <div className={`w-1.5 h-1.5 rounded-full ${isCurrent ? 'bg-slate-900' : 'bg-transparent'}`} />
                )}
              </div>
              <div className={`mt-2 text-[10px] font-medium uppercase ${isCompleted || isCurrent ? 'text-slate-900' : 'text-slate-400'}`}>
                {step.label}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
