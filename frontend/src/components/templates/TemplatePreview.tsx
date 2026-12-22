'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Monitor, Moon, Smartphone, Sun, Tablet } from 'lucide-react'
import TemplateFactory from '@/components/portfolio/TemplateFactory'
import { CATEGORY_3D, PORTFOLIO_TEMPLATES } from '@/lib/portfolio-templates'
import { makeDemoPortfolio } from '@/lib/demo-portfolio'
import { DEFAULT_TEMPLATE_MODE, type TemplateId } from '@/lib/template-ids'
import ScaledFrame from './ScaledFrame'
import UseTemplateButton from './UseTemplateButton'

const DEVICES = [
  { id: 'desktop', label: 'Desktop', width: 1280, Icon: Monitor },
  { id: 'tablet', label: 'Tablet', width: 768, Icon: Tablet },
  { id: 'phone', label: 'Phone', width: 390, Icon: Smartphone },
] as const

const SEGMENT_GROUP = 'flex rounded-lg border border-[#E7EAF0] bg-[#F7F8FA] p-0.5'
const segment = (active: boolean) =>
  `inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#4F46E5] ${
    active ? 'bg-white text-[#172033] shadow-sm' : 'text-[#667085] hover:text-[#172033]'
  }`

export default function TemplatePreview({ templateId }: { templateId: TemplateId }) {
  const info = PORTFOLIO_TEMPLATES.find((t) => t.id === templateId)!
  const [device, setDevice] = useState<(typeof DEVICES)[number]['id']>('desktop')
  const [mode, setMode] = useState<'light' | 'dark'>(DEFAULT_TEMPLATE_MODE[templateId])
  const width = DEVICES.find((d) => d.id === device)!.width
  const is3d = info.category === CATEGORY_3D
  const portfolio = useMemo(() => makeDemoPortfolio(templateId, mode), [templateId, mode])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/dashboard/templates" className="inline-flex items-center gap-1.5 rounded-md text-[13px] font-medium text-[#667085] hover:text-[#4F46E5]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to templates
        </Link>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Device width" className={SEGMENT_GROUP}>
            {DEVICES.map(({ id, label, width: w, Icon }) => (
              <button key={id} type="button" aria-pressed={device === id} onClick={() => setDevice(id)} className={segment(device === id)}>
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">{label}</span>
                <span className="sr-only sm:not-sr-only sm:text-[#98A2B3]">{` ${w}`}</span>
                <span className="sr-only"> pixels</span>
              </button>
            ))}
          </div>
          <div role="group" aria-label="Colour mode" className={SEGMENT_GROUP}>
            {(['light', 'dark'] as const).map((m) => (
              <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={segment(mode === m)}>
                {m === 'light' ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
                {m === 'light' ? 'Light' : 'Dark'}
              </button>
            ))}
          </div>
          <UseTemplateButton templateId={templateId} label="Use this template" />
        </div>
      </div>

      <section aria-label={`${info.name} preview with sample data`} className="rounded-xl border border-[#E7EAF0] bg-[#F2F4F7] p-2 sm:p-3">
        <p className="mb-2 px-1 text-[12px] text-[#667085]">
          {info.name} · sample data from a fictional person. Links in the preview are not tracked.
          {is3d && (
            <>
              {' '}
              Live 3D demo: scroll inside the frame and click a card.{' '}
              <a href={`/template-demo/${templateId}?mode=${mode}`} target="_blank" rel="noopener" className="font-medium text-[#4F46E5] underline">
                Open full screen
              </a>
            </>
          )}
        </p>
        <ScaledFrame
          key={device}
          width={width}
          height="calc(100dvh - 15rem)"
          className="min-h-[420px] rounded-lg bg-white"
          innerProps={{ tabIndex: 0, 'aria-label': 'Scrollable template preview', role: 'region' }}
        >
          {is3d ? (
            // The 3D layer restyles its whole page, so it runs in a frame of its own.
            <iframe key={mode} src={`/template-demo/${templateId}?mode=${mode}`} title={`${info.name} live 3D demo`} className="h-full w-full border-0" />
          ) : (
            <TemplateFactory portfolio={portfolio} preview />
          )}
        </ScaledFrame>
      </section>
    </div>
  )
}
