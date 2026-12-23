'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useDashboard } from '@/components/DashboardProvider'
import SubscribeButton from './SubscribeButton'
import { PORTFOLIO_TEMPLATES } from '@/lib/portfolio-templates'
import { normalizeTemplateId, type TemplateId } from '@/lib/template-ids'
import type { Portfolio } from '@/types/portfolio'

type Step = 'choose' | 'pick' | 'confirm'

const templateName = (id: string) => PORTFOLIO_TEMPLATES.find((t) => t.id === normalizeTemplateId(id))?.name ?? id

export function portfolioLabel(p: Portfolio): string {
  return p.title || p.content?.resumeAnalysis?.personal?.name || p.slug
}

/**
 * "Use template": with no portfolios it opens the create flow with this template; otherwise it offers
 * a new portfolio or switching an existing one (template only; content and customisation stay).
 */
export default function UseTemplateButton({
  templateId,
  label = 'Use template',
  variant = 'default',
  className,
}: {
  templateId: TemplateId
  label?: string
  variant?: 'default' | 'outline'
  className?: string
}) {
  const { portfolios, setCreateDialogOpen, handleApplyTemplate, lockedTemplates } = useDashboard()
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState<Step>('choose')
  const [selected, setSelected] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<Portfolio | null>(null)
  const name = templateName(templateId)
  const target = portfolios.find((p) => p.id === selected)

  useEffect(() => {
    if (!done) return
    const t = setTimeout(() => setDone(null), 10000)
    return () => clearTimeout(t)
  }, [done])

  const start = () => {
    if (portfolios.length === 0) {
      setCreateDialogOpen(true, templateId)
      return
    }
    setStep('choose')
    setSelected(portfolios[0]?.id ?? null)
    setError(null)
    setOpen(true)
  }

  const createNew = () => {
    setOpen(false)
    setCreateDialogOpen(true, templateId)
  }

  const apply = async () => {
    if (!target) return
    setSaving(true)
    setError(null)
    try {
      const updated = await handleApplyTemplate(target.id, templateId)
      setOpen(false)
      setDone(updated)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The template could not be changed. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (lockedTemplates.includes(templateId)) return <SubscribeButton className={className} />

  return (
    <>
      <Button type="button" variant={variant} onClick={start} className={className}>
        {label}
        {!label.includes(name) && <span className="sr-only">: {name}</span>}
      </Button>

      <Dialog open={open} onOpenChange={(v) => !saving && setOpen(v)}>
        <DialogContent className="bg-white sm:max-w-md">
          {step === 'choose' && (
            <>
              <DialogHeader>
                <DialogTitle>Use {name}</DialogTitle>
                <DialogDescription>Start a new portfolio with this template, or switch one you already have.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-2">
                <Button type="button" onClick={createNew} className="h-auto justify-start py-3 text-left">
                  Create a new portfolio
                </Button>
                <Button type="button" variant="outline" onClick={() => setStep('pick')} className="h-auto justify-start py-3 text-left">
                  Apply to an existing portfolio
                </Button>
              </div>
            </>
          )}

          {step === 'pick' && (
            <>
              <DialogHeader>
                <DialogTitle>Choose a portfolio</DialogTitle>
                <DialogDescription>Only the template changes. Your content, sections and custom colours stay.</DialogDescription>
              </DialogHeader>
              <fieldset>
                <legend className="sr-only">Portfolio to switch to {name}</legend>
                <ul className="max-h-64 space-y-1.5 overflow-y-auto">
                  {portfolios.map((p) => (
                    <li key={p.id}>
                      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#E7EAF0] px-3 py-2.5 has-[:checked]:border-[#4F46E5] has-[:checked]:bg-[#EEF2FF] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#4F46E5]">
                        <input
                          type="radio"
                          name="apply-portfolio"
                          value={p.id}
                          checked={selected === p.id}
                          onChange={() => setSelected(p.id)}
                          className="accent-[#4F46E5]"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13px] font-medium text-[#172033]">{portfolioLabel(p)}</span>
                          <span className="block text-[12px] text-[#667085]">Now using {templateName(p.template)}</span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
              <DialogFooter className="border-0 bg-transparent">
                <Button type="button" variant="outline" onClick={() => setStep('choose')}>
                  Back
                </Button>
                <Button type="button" disabled={!target} onClick={() => setStep('confirm')}>
                  Continue
                </Button>
              </DialogFooter>
            </>
          )}

          {step === 'confirm' && target && (
            <>
              <DialogHeader>
                <DialogTitle>Switch to {name}?</DialogTitle>
                <DialogDescription>
                  “{portfolioLabel(target)}” will use {name}. Its content, sections and custom colours and fonts stay the same, and you can
                  switch back any time.
                </DialogDescription>
              </DialogHeader>
              {error && (
                <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-[13px] text-red-700">
                  {error}
                </p>
              )}
              <DialogFooter className="border-0 bg-transparent">
                <Button type="button" variant="outline" onClick={() => setStep('pick')} disabled={saving}>
                  Back
                </Button>
                <Button type="button" onClick={apply} disabled={saving}>
                  {saving && <Loader2 className="animate-spin" aria-hidden="true" />}
                  {saving ? 'Switching…' : `Switch to ${name}`}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <div aria-live="polite" role="status" className="pointer-events-none fixed right-4 bottom-4 z-50">
        {done && (
          <div className="pointer-events-auto flex items-center gap-3 rounded-xl border border-[#E7EAF0] bg-white px-4 py-3 text-[13px] text-[#172033] shadow-lg">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>
              “{portfolioLabel(done)}” now uses {name}.
            </span>
            <Link href={`/dashboard/editor/${done.id}`} className="font-semibold text-[#4F46E5] hover:underline">
              Open in editor
            </Link>
            <button type="button" onClick={() => setDone(null)} aria-label="Dismiss" className="rounded p-0.5 text-[#667085] hover:bg-[#F2F4F7]">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </>
  )
}
