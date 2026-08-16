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

export default function EducationPanel({ portfolio, updatePortfolio }: PanelProps) {
  const { education } = portfolio.content.resumeAnalysis

  const handleUpdate = (idx: number, field: string, value: string | null) => {
    updatePortfolio(prev => {
      const next = { ...prev }
      next.content.resumeAnalysis.education[idx] = {
        ...next.content.resumeAnalysis.education[idx],
        [field]: value
      }
      return next
    })
  }

  const handleDelete = (idx: number) => {
    if (confirm('Remove this education entry?')) {
      updatePortfolio(prev => {
        const next = { ...prev }
        next.content.resumeAnalysis.education.splice(idx, 1)
        return next
      })
    }
  }

  const handleAdd = () => {
    updatePortfolio(prev => {
      const next = { ...prev }
      next.content.resumeAnalysis.education.unshift({
        institution: 'University Name',
        degree: 'Degree',
        field: 'Field of Study',
        startDate: null,
        endDate: 'YYYY'
      })
      return next
    })
  }

  return (
    <div className="space-y-6 pt-2">
      <Button variant="outline" size="sm" onClick={handleAdd} className="w-full border-[#DDE1E8] text-[#344054] hover:bg-[#F7F8FA]">
        <Plus className="w-4 h-4 mr-2" /> Add Education
      </Button>

      <div className="space-y-4">
        {education.map((edu, idx) => (
          <div key={idx} className="p-4 border border-[#E7EAF0] bg-[#FFFFFF] rounded-xl space-y-4 relative group shadow-[0_1px_3px_rgba(16,24,40,0.02)]">
            <button 
              onClick={() => handleDelete(idx)}
              className="absolute top-3 right-3 p-2 text-[#98A2B3] hover:text-[#EF4444] hover:bg-[#FEF2F2] rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <div className="space-y-2 pr-8">
              <Label>Institution</Label>
              <Input value={edu.institution} onChange={e => handleUpdate(idx, 'institution', e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Degree</Label>
                <Input value={edu.degree || ''} onChange={e => handleUpdate(idx, 'degree', e.target.value || null)} placeholder="B.S." />
              </div>
              <div className="space-y-2">
                <Label>Field of Study</Label>
                <Input value={edu.field || ''} onChange={e => handleUpdate(idx, 'field', e.target.value || null)} placeholder="Computer Science" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input value={edu.startDate || ''} onChange={e => handleUpdate(idx, 'startDate', e.target.value || null)} placeholder="YYYY" />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input value={edu.endDate || ''} onChange={e => handleUpdate(idx, 'endDate', e.target.value || null)} placeholder="YYYY" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
