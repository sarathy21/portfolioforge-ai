'use client'

import { Portfolio } from '@/types/portfolio'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Trash2, Plus } from 'lucide-react'

interface PanelProps {
  portfolio: Portfolio
  updatePortfolio: (updater: (prev: Portfolio) => Portfolio) => void
}

export default function SkillsPanel({ portfolio, updatePortfolio }: PanelProps) {
  const { skills } = portfolio.content.resumeAnalysis

  const handleUpdate = (idx: number, field: string, value: string | null) => {
    updatePortfolio(prev => {
      const next = { ...prev }
      next.content.resumeAnalysis.skills[idx] = {
        ...next.content.resumeAnalysis.skills[idx],
        [field]: value
      }
      return next
    })
  }

  const handleDelete = (idx: number) => {
    updatePortfolio(prev => {
      const next = { ...prev }
      next.content.resumeAnalysis.skills.splice(idx, 1)
      return next
    })
  }

  const handleAdd = () => {
    updatePortfolio(prev => {
      const next = { ...prev }
      next.content.resumeAnalysis.skills.unshift({
        name: 'New Skill',
        category: 'Frontend',
        proficiency: null
      })
      return next
    })
  }

  // Group skills by category for better visualization in editor
  const groupedSkills = skills.reduce((acc: Record<string, (NonNullable<Portfolio['content']['resumeAnalysis']['skills']>[number] & { originalIndex: number })[]>, skill, originalIndex: number) => {
    const cat = skill.category || 'Other'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push({ ...skill, originalIndex })
    return acc
  }, {})

  return (
    <div className="space-y-6 pt-2">
      <Button variant="outline" size="sm" onClick={handleAdd} className="w-full border-[#DDE1E8] text-[#344054] hover:bg-[#F7F8FA]">
        <Plus className="w-4 h-4 mr-2" /> Add Skill
      </Button>

      {Object.entries(groupedSkills).map(([category, catSkills]) => (
        <div key={category} className="space-y-3">
          <h3 className="font-semibold text-sm capitalize text-[#172033]">{category}</h3>
          <div className="space-y-3">
            {catSkills.map((skill) => (
              <div key={skill.originalIndex} className="p-3 border border-[#E7EAF0] bg-[#FFFFFF] rounded-lg space-y-3 relative group shadow-[0_1px_3px_rgba(16,24,40,0.02)]">
                <button 
                  onClick={() => handleDelete(skill.originalIndex)}
                  className="absolute top-2 right-2 p-1.5 text-[#98A2B3] hover:text-[#EF4444] hover:bg-[#FEF2F2] rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-2 gap-3 pr-6">
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#667085]">Name</Label>
                    <Input 
                      className="h-8 text-sm" 
                      value={skill.name} 
                      onChange={e => handleUpdate(skill.originalIndex, 'name', e.target.value)} 
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs text-[#667085]">Category</Label>
                    <Input 
                      className="h-8 text-sm" 
                      value={skill.category || ''} 
                      onChange={e => handleUpdate(skill.originalIndex, 'category', e.target.value || null)} 
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
