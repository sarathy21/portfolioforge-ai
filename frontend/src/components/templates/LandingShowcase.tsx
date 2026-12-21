'use client'

import { useMemo, useState } from 'react'
import TemplateFactory from '@/components/portfolio/TemplateFactory'
import { PORTFOLIO_TEMPLATES } from '@/lib/portfolio-templates'
import { makeDemoPortfolio } from '@/lib/demo-portfolio'
import { DEFAULT_TEMPLATE, DEFAULT_TEMPLATE_MODE, type TemplateId } from '@/lib/template-ids'
import ScaledFrame from './ScaledFrame'

/** The real templates, rendering sample data, switchable on the public landing page. */
export default function LandingShowcase() {
  const [id, setId] = useState<TemplateId>(DEFAULT_TEMPLATE)
  const info = PORTFOLIO_TEMPLATES.find((t) => t.id === id)!
  const portfolio = useMemo(() => makeDemoPortfolio(id, DEFAULT_TEMPLATE_MODE[id]), [id])

  return (
    <div className="overflow-hidden rounded-xl border border-[#D0D5DD] bg-white shadow-[0_24px_60px_-20px_rgba(23,32,51,0.25)] lg:grid lg:grid-cols-[208px_1fr]">
      <div
        role="group"
        aria-label="Choose a template to preview"
        className="flex gap-1 overflow-x-auto border-b border-[#E7EAF0] bg-[#F7F8FA] p-2 lg:flex-col lg:border-b-0 lg:border-r"
      >
        {PORTFOLIO_TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={t.id === id}
            onClick={() => setId(t.id)}
            className={`shrink-0 rounded-md px-3 py-2 text-left text-[13px] font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#4F46E5] ${
              t.id === id ? 'bg-[#4F46E5] text-white' : 'text-[#475467] hover:bg-[#EAECF0]'
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>
      <div className="min-w-0">
        <p className="border-b border-[#E7EAF0] px-4 py-2.5 text-[13px] text-[#475467]">
          {info.bestFor}. Sample data, fictional person.
        </p>
        <ScaledFrame
          key={id}
          width={1280}
          height="min(640px, 70vh)"
          innerProps={{ tabIndex: 0, role: 'region', 'aria-label': `${info.name} template preview`, onClickCapture: (e) => e.preventDefault() }}
        >
          <TemplateFactory portfolio={portfolio} preview />
        </ScaledFrame>
      </div>
    </div>
  )
}
