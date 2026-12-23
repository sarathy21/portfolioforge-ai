'use client'

import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog'
import { X } from 'lucide-react'
import CreateProgress, { CreationStep } from './CreateProgress'

// Step Components
import SourceStep from './steps/SourceStep'
import AnalysisStep from './steps/AnalysisStep'
import ReviewStep from './steps/ReviewStep'
import DirectionStep from './steps/DirectionStep'
import TemplateStep from './steps/TemplateStep'
import GeneratingStep from './steps/GeneratingStep'
import { useDashboard } from '@/components/DashboardProvider'
import { DEFAULT_TEMPLATE, recommendTemplate, type TemplateId } from '@/lib/template-ids'

interface CreatePortfolioModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  resumes: any[]
  /** Template chosen in the gallery. It is preselected and the direction step does not replace it. */
  initialTemplate?: TemplateId
}

export default function CreatePortfolioModal({ open, onOpenChange, resumes, initialTemplate }: CreatePortfolioModalProps) {
  const [step, setStep] = useState<CreationStep>('source')
  
  // Creation State
  const [resumeId, setResumeId] = useState<string | null>(null)
  const [resumeAnalysis, setResumeAnalysis] = useState<any | null>(null)
  const [direction, setDirection] = useState<string>('technical')
  const [template, setTemplate] = useState<string>(DEFAULT_TEMPLATE)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const { lockedTemplates } = useDashboard()

  useEffect(() => {
    if (open && initialTemplate) setTemplate(initialTemplate)
  }, [open, initialTemplate])

  const handleClose = () => {
    // Prevent closing during async operations
    if (step === 'analysis' || step === 'generating') return
    
    onOpenChange(false)
    // Reset state after animation
    setTimeout(() => {
      setStep('source')
      setResumeId(null)
      setResumeAnalysis(null)
      setDirection('technical')
      setTemplate(DEFAULT_TEMPLATE)
      setUploadError(null)
    }, 200)
  }

  return (
    <Dialog open={open} onOpenChange={(val) => !val && handleClose()}>
      <DialogContent className="sm:max-w-[850px] max-h-[90vh] flex flex-col p-0 overflow-hidden bg-white border-0 shadow-2xl rounded-xl">
        <div className="flex flex-col md:flex-row flex-1 min-h-[500px] max-h-[90vh] overflow-hidden">
          
          <CreateProgress currentStep={step} />

          <div className="flex-1 relative flex flex-col min-h-0 overflow-hidden">
            {/* Close Button */}
            {(step !== 'analysis' && step !== 'generating') && (
              <button 
                onClick={handleClose} 
                className="absolute top-4 right-4 z-10 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 p-1.5 rounded-full transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <div className="flex-1 overflow-y-auto min-h-0">
              {step === 'source' && (
                <SourceStep 
                  resumes={resumes}
                  externalError={uploadError}
                  onSelect={(id, analysis) => {
                    setUploadError(null)
                    setResumeId(id)
                    setResumeAnalysis(analysis)
                    setStep('review')
                  }}
                  onUploadStart={() => {
                    setUploadError(null)
                    setStep('analysis')
                  }}
                  onUploadComplete={(id, analysis) => {
                    setResumeId(id)
                    setResumeAnalysis(analysis)
                    setStep('review')
                  }}
                  onUploadError={(msg) => {
                    setUploadError(msg)
                    setStep('source')
                  }}
                />
              )}

              {step === 'analysis' && (
                <AnalysisStep />
              )}

              {step === 'review' && (
                <ReviewStep 
                  analysis={resumeAnalysis}
                  onContinue={() => setStep('direction')}
                />
              )}

              {step === 'direction' && (
                <DirectionStep 
                  value={direction}
                  onChange={setDirection}
                  onContinue={() => {
                    // Preselect the recommended template; the user can still pick another one.
                    const suggested = recommendTemplate(direction, !resumeAnalysis?.experience?.length)
                    if (!initialTemplate) setTemplate(lockedTemplates.includes(suggested) ? DEFAULT_TEMPLATE : suggested)
                    setStep('design')
                  }}
                />
              )}

              {step === 'design' && (
                <TemplateStep 
                  direction={direction}
                  isEarlyCareer={!resumeAnalysis?.experience?.length}
                  value={template}
                  onChange={setTemplate}
                  onBack={() => setStep('direction')}
                  onContinue={() => setStep('generating')}
                />
              )}

              {step === 'generating' && (
                <GeneratingStep 
                  resumeId={resumeId!}
                  template={template}
                  direction={direction}
                  analysisCounts={resumeAnalysis ? {
                    skills: resumeAnalysis.skills?.length || 0,
                    projects: resumeAnalysis.projects?.length || 0,
                    education: resumeAnalysis.education?.length || 0,
                    experience: resumeAnalysis.experience?.length || 0,
                  } : undefined}
                  onClose={handleClose}
                />
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
