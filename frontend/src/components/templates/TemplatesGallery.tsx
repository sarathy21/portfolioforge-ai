'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { useDashboard } from '@/components/DashboardProvider'
import TemplateFactory from '@/components/portfolio/TemplateFactory'
import { CATEGORY_3D, PORTFOLIO_TEMPLATES, TEMPLATE_AUDIENCES, type TemplateAudience } from '@/lib/portfolio-templates'
import { makeDemoPortfolio } from '@/lib/demo-portfolio'
import { DEFAULT_TEMPLATE_MODE, PREMIUM_PRICE, recommendForAnalysis, type TemplateId } from '@/lib/template-ids'
import ScaledFrame from './ScaledFrame'
import UseTemplateButton from './UseTemplateButton'

const FILTERS = ['All', ...TEMPLATE_AUDIENCES] as const
type Filter = (typeof FILTERS)[number]

const BADGE = 'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold'

/** Renders the real template with sample data once the card scrolls near the viewport. */
function LiveThumbnail({ templateId }: { templateId: TemplateId }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const portfolio = useMemo(() => makeDemoPortfolio(templateId, DEFAULT_TEMPLATE_MODE[templateId]), [templateId])

  useEffect(() => {
    const el = ref.current
    if (!el || visible) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true)
          io.disconnect()
        }
      },
      { rootMargin: '200px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [visible])

  return (
    <div ref={ref} aria-hidden="true" className="border-b border-[#E7EAF0] bg-[#F7F8FA]">
      {visible ? (
        <ScaledFrame width={1280} aspect="16 / 10" innerProps={{ inert: true, className: 'pointer-events-none select-none' }}>
          <TemplateFactory portfolio={portfolio} preview />
        </ScaledFrame>
      ) : (
        <div className="aspect-[16/10] animate-pulse motion-reduce:animate-none" />
      )}
    </div>
  )
}

export default function TemplatesGallery() {
  const { resumes } = useDashboard()
  const [filter, setFilter] = useState<Filter>('All')

  // Recommendation from the most recent resume that has an analysis; none without one.
  const recommended = useMemo(() => {
    const latest = [...resumes]
      .filter((r) => r?.analysis && typeof r.analysis === 'object')
      .sort((a, b) => String(b.created_at ?? '').localeCompare(String(a.created_at ?? '')))[0]
    return latest ? recommendForAnalysis(latest.analysis) : null
  }, [resumes])

  const shown = PORTFOLIO_TEMPLATES.filter((t) => filter === 'All' || t.audience.includes(filter as TemplateAudience))

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Filter templates by audience" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`h-8 rounded-full border px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] ${
              filter === f ? 'border-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-[#E7EAF0] bg-white text-[#344054] hover:bg-[#F7F8FA]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#DDE1E8] p-8 text-center text-[14px] text-[#667085]">
          No templates for this audience yet. Choose All to see every template.
        </p>
      ) : (
        <>
          {[
            { id: '3d', title: '3D', note: 'Scroll-driven 3D sites. Open Preview to try the live demo.', items: shown.filter((t) => t.category === CATEGORY_3D) },
            { id: 'classic', title: 'Classic', note: null, items: shown.filter((t) => t.category !== CATEGORY_3D) },
          ]
            .filter((section) => section.items.length > 0)
            .map((section) => (
              <section key={section.id} aria-labelledby={`templates-${section.id}`} className="space-y-3">
                <div>
                  <h2 id={`templates-${section.id}`} className="text-[18px] font-semibold text-[#172033]">{section.title}</h2>
                  {section.note && <p className="text-[13px] text-[#667085]">{section.note}</p>}
                </div>
                <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {section.items.map((t) => (
            <li key={t.id} className="flex flex-col overflow-hidden rounded-xl border border-[#E7EAF0] bg-white shadow-[0_1px_3px_rgba(16,24,40,0.02)]">
              <LiveThumbnail templateId={t.id} />
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="mr-1 text-[15px] font-semibold text-[#172033]">{t.name}</h3>
                    {t.tier === 'premium' ? (
                      <span className={`${BADGE} bg-[#FEF3C7] text-[#92400E]`}>Premium · {PREMIUM_PRICE}</span>
                    ) : (
                      <span className={`${BADGE} bg-[#ECFDF3] text-[#067647]`}>Free</span>
                    )}
                    {t.isNew && <span className={`${BADGE} bg-[#EEF2FF] text-[#4338CA]`}>New</span>}
                    {recommended === t.id && <span className={`${BADGE} bg-[#FFF4E5] text-[#93370D]`}>Recommended for you</span>}
                  </div>
                  <p className="mt-1 text-[13px] text-[#475467]">{t.bestFor}</p>
                </div>
                <ul className="flex flex-wrap gap-1.5" aria-label="Good for">
                  {t.audience.map((a) => (
                    <li key={a} className="rounded-md border border-[#E7EAF0] bg-[#F7F8FA] px-2 py-0.5 text-[11px] font-medium text-[#475467]">
                      {a}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex gap-2 pt-1">
                  <Link href={`/dashboard/templates/${t.id}`} className={buttonVariants({ variant: 'outline', className: 'flex-1' })}>
                    Preview<span className="sr-only"> {t.name}</span>
                  </Link>
                  <UseTemplateButton templateId={t.id} className="flex-1" />
                </div>
              </div>
            </li>
                  ))}
                </ul>
              </section>
            ))}
        </>
      )}
    </div>
  )
}
