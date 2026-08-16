'use client'

import { Portfolio } from '@/types/portfolio'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface PanelProps {
  portfolio: Portfolio
  updatePortfolio: (updater: (prev: Portfolio) => Portfolio) => void
}

export default function ContactPanel({ portfolio, updatePortfolio }: PanelProps) {
  const { personal } = portfolio.content.resumeAnalysis

  const handleChange = (field: string, value: string) => {
    updatePortfolio((prev) => {
      const next = { ...prev }
      next.content.resumeAnalysis.personal = {
        ...next.content.resumeAnalysis.personal,
        [field]: value || null
      }
      return next
    })
  }

  return (
    <div className="space-y-4 pt-2">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input 
          id="email" 
          type="email"
          value={personal.email || ''} 
          onChange={(e) => handleChange('email', e.target.value)} 
          placeholder="hello@example.com"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="linkedin">LinkedIn URL</Label>
        <Input 
          id="linkedin" 
          type="url"
          value={personal.linkedin || ''} 
          onChange={(e) => handleChange('linkedin', e.target.value)} 
          placeholder="https://linkedin.com/in/username"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="github">GitHub URL</Label>
        <Input 
          id="github" 
          type="url"
          value={personal.github || ''} 
          onChange={(e) => handleChange('github', e.target.value)} 
          placeholder="https://github.com/username"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="website">Personal Website URL</Label>
        <Input 
          id="website" 
          type="url"
          value={personal.website || ''} 
          onChange={(e) => handleChange('website', e.target.value)} 
          placeholder="https://yourdomain.com"
        />
      </div>
    </div>
  )
}
