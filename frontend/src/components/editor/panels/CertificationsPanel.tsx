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

export default function CertificationsPanel({ portfolio, updatePortfolio }: PanelProps) {
  const { certifications } = portfolio.content.resumeAnalysis

  const handleUpdate = (idx: number, field: string, value: string | null) => {
    updatePortfolio(prev => {
      const next = { ...prev }
      next.content.resumeAnalysis.certifications[idx] = {
        ...next.content.resumeAnalysis.certifications[idx],
        [field]: value
      }
      return next
    })
  }

  const handleDelete = (idx: number) => {
    if (confirm('Remove this certification?')) {
      updatePortfolio(prev => {
        const next = { ...prev }
        next.content.resumeAnalysis.certifications.splice(idx, 1)
        return next
      })
    }
  }

  const handleAdd = () => {
    updatePortfolio(prev => {
      const next = { ...prev }
      next.content.resumeAnalysis.certifications.unshift({
        name: 'Certification Name',
        issuer: 'Issuing Organization',
        date: null,
        credentialUrl: null
      })
      return next
    })
  }

  return (
    <div className="space-y-6 pt-2">
      <Button variant="outline" size="sm" onClick={handleAdd} className="w-full border-[#DDE1E8] text-[#344054] hover:bg-[#F7F8FA]">
        <Plus className="w-4 h-4 mr-2" /> Add Certification
      </Button>

      <div className="space-y-4">
        {certifications.map((cert, idx) => (
          <div key={idx} className="p-4 border border-[#E7EAF0] bg-[#FFFFFF] rounded-xl space-y-4 relative group shadow-[0_1px_3px_rgba(16,24,40,0.02)]">
            <button 
              onClick={() => handleDelete(idx)}
              className="absolute top-3 right-3 p-2 text-[#98A2B3] hover:text-[#EF4444] hover:bg-[#FEF2F2] rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <div className="space-y-2 pr-8">
              <Label>Name</Label>
              <Input value={cert.name} onChange={e => handleUpdate(idx, 'name', e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Issuer</Label>
              <Input value={cert.issuer || ''} onChange={e => handleUpdate(idx, 'issuer', e.target.value || null)} placeholder="e.g. AWS" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input value={cert.date || ''} onChange={e => handleUpdate(idx, 'date', e.target.value || null)} placeholder="YYYY" />
              </div>
              <div className="space-y-2">
                <Label>Credential URL</Label>
                <Input value={cert.credentialUrl || ''} onChange={e => handleUpdate(idx, 'credentialUrl', e.target.value || null)} placeholder="https://..." />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
