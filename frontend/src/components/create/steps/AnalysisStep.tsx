'use client'

import { useState, useEffect } from 'react'
import { Loader2, Check } from 'lucide-react'

export default function AnalysisStep() {
  const [stage, setStage] = useState(0)

  // This is purely visual pacing since the backend just gives us a single processing API
  // It provides meaningful feedback that the AI is doing something complex.
  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 1500),
      setTimeout(() => setStage(2), 3500),
      setTimeout(() => setStage(3), 6000),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  const stages = [
    "Reading your profile",
    "Identifying skills and metrics",
    "Organizing project experience",
    "Preparing portfolio profile"
  ]

  return (
    <div className="p-6 md:p-12 flex flex-col items-center justify-center min-h-[400px] animate-in fade-in zoom-in-95 duration-300">
      
      <div className="relative mb-8">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center border border-slate-100 relative z-10">
          <Loader2 className="w-8 h-8 text-slate-900 animate-spin" />
        </div>
        <div className="absolute inset-0 border-4 border-slate-200/50 rounded-full animate-ping opacity-20" />
      </div>

      <h3 className="text-[16px] font-semibold text-slate-900 mb-6">Understanding your resume...</h3>

      <div className="space-y-4 w-full max-w-[260px]">
        {stages.map((text, i) => {
          const isActive = stage === i
          const isComplete = stage > i
          const isPending = stage < i

          return (
            <div key={i} className={`flex items-center transition-opacity duration-300 ${isPending ? 'opacity-30' : 'opacity-100'}`}>
              <div className="w-5 h-5 mr-3 shrink-0 flex items-center justify-center">
                {isComplete ? (
                  <Check className="w-4 h-4 text-slate-900" />
                ) : isActive ? (
                  <div className="w-1.5 h-1.5 bg-slate-900 rounded-full animate-pulse" />
                ) : (
                  <div className="w-1.5 h-1.5 border-2 border-slate-300 rounded-full" />
                )}
              </div>
              <span className={`text-[13px] ${isComplete ? 'text-slate-500 line-through' : isActive ? 'text-slate-900 font-medium' : 'text-slate-400'}`}>
                {text}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
