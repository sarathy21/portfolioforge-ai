'use client'

import { Portfolio } from '@/types/portfolio'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ArrowUp, ArrowDown } from 'lucide-react'

interface PanelProps {
  portfolio: Portfolio
  updatePortfolio: (updater: (prev: Portfolio) => Portfolio) => void
}

export default function SectionsPanel({ portfolio, updatePortfolio }: PanelProps) {
  const { specification, resumeAnalysis } = portfolio.content
  const sections = specification.sections || []

  // Ensure experience is respected
  const hasExperience = resumeAnalysis.experience && resumeAnalysis.experience.length > 0

  const toggleSection = (id: string, currentEnabled: boolean) => {
    if (id === 'experience' && !hasExperience) return // safeguard

    updatePortfolio(prev => {
      const next = { ...prev }
      const sec = next.content.specification.sections.find(s => s.id === id)
      if (sec) sec.enabled = !currentEnabled
      return next
    })
  }

  const moveSection = (idx: number, direction: 'up' | 'down') => {
    updatePortfolio(prev => {
      const next = { ...prev }
      const newSections = [...next.content.specification.sections].sort((a, b) => a.priority - b.priority)
      
      if (direction === 'up' && idx > 0) {
        // Swap priority
        const temp = newSections[idx].priority
        newSections[idx].priority = newSections[idx - 1].priority
        newSections[idx - 1].priority = temp
      } else if (direction === 'down' && idx < newSections.length - 1) {
        // Swap priority
        const temp = newSections[idx].priority
        newSections[idx].priority = newSections[idx + 1].priority
        newSections[idx + 1].priority = temp
      }
      
      // Force continuous priority values
      newSections.sort((a, b) => a.priority - b.priority).forEach((s, i) => s.priority = i)
      next.content.specification.sections = newSections
      return next
    })
  }

  const sortedSections = [...sections].sort((a, b) => a.priority - b.priority)

  return (
    <div className="space-y-4 pt-2">
      <div className="space-y-2">
        {sortedSections.map((section, idx) => {
          const isExperienceEmpty = section.id === 'experience' && !hasExperience

          return (
            <div 
              key={section.id} 
              className={`flex items-center justify-between p-3 border rounded-xl shadow-[0_1px_3px_rgba(16,24,40,0.02)] ${isExperienceEmpty ? 'opacity-50 bg-[#F5F6F8] border-[#E7EAF0]' : 'bg-[#FFFFFF] border-[#E7EAF0] hover:border-[#DDE1E8] transition-colors'}`}
            >
              <div className="flex items-center gap-3">
                <Switch 
                  checked={isExperienceEmpty ? false : section.enabled}
                  disabled={isExperienceEmpty}
                  onCheckedChange={() => toggleSection(section.id, section.enabled)}
                  className="data-[state=checked]:bg-[#4F46E5]"
                />
                <Label className={`capitalize text-[13px] font-semibold tracking-wide ${isExperienceEmpty ? 'text-[#98A2B3]' : 'text-[#172033]'}`}>
                  {section.id}
                </Label>
              </div>

              <div className="flex items-center gap-1 border border-[#E7EAF0] rounded-lg p-0.5 bg-[#F5F6F8]">
                <button 
                  onClick={() => moveSection(idx, 'up')}
                  disabled={idx === 0}
                  className="p-1 text-[#667085] hover:text-[#172033] hover:bg-[#FFFFFF] rounded-md disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#667085] transition-colors shadow-sm"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <div className="w-px h-3 bg-[#E7EAF0]" />
                <button 
                  onClick={() => moveSection(idx, 'down')}
                  disabled={idx === sortedSections.length - 1}
                  className="p-1 text-[#667085] hover:text-[#172033] hover:bg-[#FFFFFF] rounded-md disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#667085] transition-colors shadow-sm"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {!hasExperience && (
        <p className="text-xs text-amber-600 mt-4">
          Experience section is disabled because no work experience was found in your resume.
        </p>
      )}
    </div>
  )
}
