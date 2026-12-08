'use client'

import { Portfolio } from '@/types/portfolio'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import CopilotTrigger from '../copilot/CopilotTrigger'
import { CopilotTarget } from '@/types/copilot'
import ImageUploadField from '../ImageUploadField'

interface PanelProps {
  portfolio: Portfolio
  updatePortfolio: (updater: (prev: Portfolio) => Portfolio) => void
  openCopilot?: (target: CopilotTarget, content: string, onApply: (suggested: string) => void) => void
}

export default function AboutPanel({ portfolio, updatePortfolio, openCopilot }: PanelProps) {
  const { professional, personal } = portfolio.content.resumeAnalysis

  const setPersonal = (patch: Partial<Portfolio['content']['resumeAnalysis']['personal']>) =>
    updatePortfolio((prev) => {
      const next = { ...prev }
      next.content.resumeAnalysis.personal = { ...next.content.resumeAnalysis.personal, ...patch }
      return next
    })

  const handleChange = (value: string) => {
    updatePortfolio((prev) => {
      const next = { ...prev }
      next.content.resumeAnalysis.professional.summary = value || null
      return next
    })
  }

  return (
    <div className="space-y-4 pt-2">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="summary">Professional Summary</Label>
          {openCopilot && (
            <CopilotTrigger 
              onClick={() => openCopilot('summary', professional.summary || '', handleChange)} 
            />
          )}
        </div>
        <Textarea 
          id="summary" 
          value={professional.summary || ''} 
          onChange={(e) => handleChange(e.target.value)} 
          placeholder="A passionate developer..."
          className="min-h-[200px]"
        />
        <p className="text-[12px] text-[#667085] mt-2">
          {professional.summary?.length || 0} characters. Keep it concise for better readability.
        </p>
      </div>

      <ImageUploadField
        label="About photo"
        value={personal.aboutImage}
        alt={personal.aboutImageAlt}
        onChange={(url) => setPersonal({ aboutImage: url })}
        onAltChange={(alt) => setPersonal({ aboutImageAlt: alt })}
      />
    </div>
  )
}
