'use client'

import { Portfolio } from '@/types/portfolio'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import CopilotTrigger from '../copilot/CopilotTrigger'
import { CopilotTarget } from '@/types/copilot'
import ImageUploadField from '../ImageUploadField'

interface PanelProps {
  portfolio: Portfolio
  updatePortfolio: (updater: (prev: Portfolio) => Portfolio) => void
  openCopilot?: (target: CopilotTarget, content: string, onApply: (suggested: string) => void) => void
}

export default function ProfilePanel({ portfolio, updatePortfolio, openCopilot }: PanelProps) {
  const { personal, professional } = portfolio.content.resumeAnalysis

  const handleChange = (field: string, value: string, isPersonal = true) => {
    updatePortfolio((prev) => {
      const next = { ...prev }
      if (isPersonal) {
        next.content.resumeAnalysis.personal = {
          ...next.content.resumeAnalysis.personal,
          [field]: value || null
        }
      } else {
        next.content.resumeAnalysis.professional = {
          ...next.content.resumeAnalysis.professional,
          [field]: value || null
        }
      }
      return next
    })
  }

  return (
    <div className="space-y-4 pt-2">
      <div className="space-y-2">
        <Label htmlFor="name">Full Name</Label>
        <Input 
          id="name" 
          value={personal.name || ''} 
          onChange={(e) => handleChange('name', e.target.value)} 
          placeholder="John Doe"
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="headline">Headline</Label>
          {openCopilot && (
            <CopilotTrigger 
              onClick={() => openCopilot('headline', professional.headline || '', (val) => handleChange('headline', val, false))} 
            />
          )}
        </div>
        <Input 
          id="headline" 
          value={professional.headline || ''} 
          onChange={(e) => handleChange('headline', e.target.value, false)} 
          placeholder="Software Engineer"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input 
          id="location" 
          value={personal.location || ''} 
          onChange={(e) => handleChange('location', e.target.value)} 
          placeholder="San Francisco, CA"
        />
      </div>

      <ImageUploadField
        label="Hero photo"
        value={personal.heroImage}
        alt={personal.heroImageAlt}
        onChange={(url) => handleChange('heroImage', url ?? '')}
        onAltChange={(alt) => handleChange('heroImageAlt', alt ?? '')}
        hint="Shown at the top of templates that have a photo. JPEG, PNG or WebP, up to 4 MB."
      />
    </div>
  )
}
