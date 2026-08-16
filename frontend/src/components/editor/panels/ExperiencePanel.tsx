'use client'

import { Portfolio } from '@/types/portfolio'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Trash2, Plus } from 'lucide-react'

interface PanelProps {
  portfolio: Portfolio
  updatePortfolio: (updater: (prev: Portfolio) => Portfolio) => void
}

export default function ExperiencePanel({ portfolio, updatePortfolio }: PanelProps) {
  const { experience } = portfolio.content.resumeAnalysis

  const handleUpdate = (idx: number, field: string, value: string | null | string[]) => {
    updatePortfolio(prev => {
      const next = { ...prev }
      next.content.resumeAnalysis.experience[idx] = {
        ...next.content.resumeAnalysis.experience[idx],
        [field]: value
      }
      return next
    })
  }

  const handleDelete = (idx: number) => {
    if (confirm('Are you sure you want to remove this experience?')) {
      updatePortfolio(prev => {
        const next = { ...prev }
        next.content.resumeAnalysis.experience.splice(idx, 1)
        return next
      })
    }
  }

  const handleAdd = () => {
    updatePortfolio(prev => {
      const next = { ...prev }
      next.content.resumeAnalysis.experience.unshift({
        company: 'New Company',
        role: 'Job Title',
        location: null,
        startDate: 'YYYY',
        endDate: 'Present',
        description: null,
        achievements: []
      })
      return next
    })
  }

  return (
    <div className="space-y-6 pt-2">
      <Button variant="outline" size="sm" onClick={handleAdd} className="w-full border-[#DDE1E8] text-[#344054] hover:bg-[#F7F8FA]">
        <Plus className="w-4 h-4 mr-2" /> Add Experience
      </Button>

      <div className="space-y-6">
        {experience.map((exp, idx) => (
          <div key={idx} className="p-4 border border-[#E7EAF0] bg-[#FFFFFF] rounded-xl space-y-4 relative group shadow-[0_1px_3px_rgba(16,24,40,0.02)]">
            <button 
              onClick={() => handleDelete(idx)}
              className="absolute top-3 right-3 p-2 text-[#98A2B3] hover:text-[#EF4444] hover:bg-[#FEF2F2] rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Role/Title</Label>
                <Input value={exp.role} onChange={e => handleUpdate(idx, 'role', e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Company</Label>
                <Input value={exp.company} onChange={e => handleUpdate(idx, 'company', e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Location</Label>
                <Input value={exp.location || ''} onChange={e => handleUpdate(idx, 'location', e.target.value || null)} placeholder="e.g. Remote" />
              </div>
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input value={exp.startDate || ''} onChange={e => handleUpdate(idx, 'startDate', e.target.value || null)} placeholder="MMM YYYY" />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input value={exp.endDate || ''} onChange={e => handleUpdate(idx, 'endDate', e.target.value || null)} placeholder="Present" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea 
                value={exp.description || ''} 
                onChange={e => handleUpdate(idx, 'description', e.target.value || null)} 
                className="h-20"
              />
            </div>

            <div className="space-y-2">
              <Label>Achievements (one per line)</Label>
              <Textarea 
                value={(exp.achievements || []).join('\n')} 
                onChange={e => handleUpdate(idx, 'achievements', e.target.value.split('\n').filter(Boolean))} 
                className="h-24"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
