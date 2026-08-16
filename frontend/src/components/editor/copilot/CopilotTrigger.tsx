'use client'

import { Sparkles } from 'lucide-react'

interface CopilotTriggerProps {
  label?: string
  onClick: () => void
  className?: string
}

export default function CopilotTrigger({ label = 'Improve with AI', onClick, className = '' }: CopilotTriggerProps) {
  return (
    <button
      onClick={(e) => {
        e.preventDefault()
        onClick()
      }}
      className={`inline-flex items-center gap-1.5 px-2 py-1 text-[10px] uppercase font-bold tracking-wider text-[#4F46E5] bg-[#EEF2FF] hover:bg-[#E0E7FF] rounded transition-colors group ${className}`}
    >
      <Sparkles className="w-3 h-3 text-[#818CF8] group-hover:text-[#4F46E5] transition-colors" />
      {label}
    </button>
  )
}
