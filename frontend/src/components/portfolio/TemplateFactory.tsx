import type React from 'react'
import { Portfolio } from '@/types/portfolio'
import { normalizeTemplateId, type TemplateId } from '@/lib/template-ids'
import TerminalTemplate from './templates/TerminalTemplate'
import ExecutiveTemplate from './templates/ExecutiveTemplate'
import StudioTemplate from './templates/StudioTemplate'
import ScholarTemplate from './templates/ScholarTemplate'
import SparkTemplate from './templates/SparkTemplate'
import { AnalyticsProvider } from './AnalyticsProvider'

const templates: Record<TemplateId, React.ComponentType<{ portfolio: Portfolio }>> = {
  terminal: TerminalTemplate,
  executive: ExecutiveTemplate,
  studio: StudioTemplate,
  scholar: ScholarTemplate,
  spark: SparkTemplate,
}

// Light-mode accents are dark enough for 4.5:1 text on white; dark-mode accents are light enough on near-black.
const ACCENTS: Record<string, { light: string; dark: string }> = {
  purple: { light: '#7e22ce', dark: '#c084fc' },
  blue: { light: '#1d4ed8', dark: '#60a5fa' },
  emerald: { light: '#047857', dark: '#34d399' },
  orange: { light: '#c2410c', dark: '#fb923c' },
  rose: { light: '#be123c', dark: '#fb7185' },
  neutral: { light: '#475569', dark: '#d4d4d8' },
}

export default function TemplateFactory({ portfolio }: { portfolio: Portfolio }) {
  // Old rows may still hold modern-developer / professional / minimal.
  const templateId = normalizeTemplateId(portfolio.content?.specification?.template ?? portfolio.template)
  const TemplateComponent = templates[templateId]

  const theme = portfolio.content.specification.theme
  const isDark = theme.mode === 'dark'
  const accent = (ACCENTS[theme.accent] ?? ACCENTS.purple)[isDark ? 'dark' : 'light']

  // Templates draw their own surfaces; these shared variables carry mode and accent into all of them.
  const style = {
    '--portfolio-bg': isDark ? '#09090b' : '#ffffff',
    '--portfolio-text': isDark ? '#f8fafc' : '#0f172a',
    '--portfolio-accent': accent,
    '--portfolio-on-accent': isDark ? '#111111' : '#ffffff',
    '--portfolio-accent-soft': `color-mix(in srgb, ${accent} 14%, transparent)`,
    backgroundColor: 'var(--portfolio-bg)',
    color: 'var(--portfolio-text)',
    minHeight: '100vh',
  } as React.CSSProperties

  return (
    <AnalyticsProvider portfolioId={portfolio.id}>
      <div
        style={style}
        className="portfolio-root @container antialiased"
        data-template={templateId}
        data-mode={isDark ? 'dark' : 'light'}
      >
        <TemplateComponent portfolio={portfolio} />
      </div>
    </AnalyticsProvider>
  )
}
