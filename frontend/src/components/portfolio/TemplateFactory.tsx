import type React from 'react'
import { Portfolio } from '@/types/portfolio'
import { normalizeTemplateId, type TemplateId } from '@/lib/template-ids'
import { HEX_COLOR_RE, modeForSurface, resolveTheme } from '@/lib/theme-custom'
import TerminalTemplate from './templates/TerminalTemplate'
import ExecutiveTemplate from './templates/ExecutiveTemplate'
import StudioTemplate from './templates/StudioTemplate'
import ScholarTemplate from './templates/ScholarTemplate'
import SparkTemplate from './templates/SparkTemplate'
import BentoTemplate from './templates/BentoTemplate'
import CrimsonTemplate from './templates/CrimsonTemplate'
import NebulaTemplate from './templates/NebulaTemplate'
import RubyTemplate from './templates/RubyTemplate'
import CobaltTemplate from './templates/CobaltTemplate'
import LuminaTemplate from './templates/LuminaTemplate'
import RequestTemplate from './templates/RequestTemplate'
import Journey3DTemplate from './templates/Journey3DTemplate'
import CrewTemplate from './templates/CrewTemplate'
import PrestigeTemplate from './templates/PrestigeTemplate'
import { AnalyticsProvider } from './AnalyticsProvider'
import { FONT_VARIABLE_CLASSES } from './fonts'

const templates: Record<TemplateId, React.ComponentType<{ portfolio: Portfolio; preview?: boolean; live3d?: boolean }>> = {
  crimson: CrimsonTemplate,
  nebula: NebulaTemplate,
  ruby: RubyTemplate,
  cobalt: CobaltTemplate,
  request: RequestTemplate,
  journey3d: Journey3DTemplate,
  crew: CrewTemplate,
  prestige: PrestigeTemplate,
  terminal: TerminalTemplate,
  executive: ExecutiveTemplate,
  studio: StudioTemplate,
  scholar: ScholarTemplate,
  spark: SparkTemplate,
  bento: BentoTemplate,
  lumina: LuminaTemplate,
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

// A template with its own signature colour uses it instead of the named accent. A custom accentColor still wins.
const TEMPLATE_ACCENT: Partial<Record<TemplateId, { light: string; dark: string }>> = {
  crimson: { light: '#e11d2e', dark: '#ff5a67' },
  nebula: { light: '#5b3df5', dark: '#7c5cff' },
  ruby: { light: '#dc1430', dark: '#ff5a67' },
  cobalt: { light: '#0b4ff5', dark: '#5b8cff' },
  lumina: { light: '#7c5cff', dark: '#9b82ff' },
  request: { light: '#3b3bff', dark: '#7c7cff' },
  journey3d: { light: '#3b3bff', dark: '#7c7cff' },
  crew: { light: '#c2330a', dark: '#ff4a1c' },
  prestige: { light: '#7d5f18', dark: '#d4b25f' },
}

/** `preview` renders without AnalyticsProvider, so links fall back to its no-op tracker and no events are sent. */
/** `live3d` keeps a 3D layer on in preview mode; only for a page that holds nothing but the template. */
export default function TemplateFactory({ portfolio, preview = false, live3d = false }: { portfolio: Portfolio; preview?: boolean; live3d?: boolean }) {
  // Old rows may still hold modern-developer / professional / minimal.
  const templateId = normalizeTemplateId(portfolio.content?.specification?.template ?? portfolio.template)
  const TemplateComponent = templates[templateId]

  const theme = portfolio.content.specification.theme
  const custom = theme.custom
  // A valid custom background decides the mode, so text on it stays readable; otherwise use the chosen mode.
  const surface = custom?.surface && HEX_COLOR_RE.test(custom.surface) ? custom.surface : undefined
  const mode = surface ? modeForSurface(surface) : theme.mode === 'dark' ? 'dark' : 'light'
  const { vars } = resolveTheme(mode, (TEMPLATE_ACCENT[templateId] ?? ACCENTS[theme.accent] ?? ACCENTS.purple)[mode], custom, theme.typography?.density)
  const rendered: Portfolio =
    mode === theme.mode
      ? portfolio
      : { ...portfolio, content: { ...portfolio.content, specification: { ...portfolio.content.specification, theme: { ...theme, mode } } } }

  const style = {
    ...vars,
    '--portfolio-bg': mode === 'dark' ? '#09090b' : '#ffffff',
    '--portfolio-text': mode === 'dark' ? '#f8fafc' : '#0f172a',
    backgroundColor: 'var(--portfolio-surface, var(--portfolio-bg))',
    color: 'var(--portfolio-ink, var(--portfolio-text))',
    // In a preview frame, fill the frame rather than the browser window.
    minHeight: preview ? '100%' : '100vh',
  } as React.CSSProperties

  const page = (
    <div
      style={style}
      className={`portfolio-root @container antialiased ${FONT_VARIABLE_CLASSES}`}
      data-template={templateId}
      data-mode={mode}
    >
      <TemplateComponent live3d={live3d} portfolio={rendered} preview={preview} />
      <p className="border-t border-current/10 px-4 py-4 text-center text-[0.8125rem]">
        Made with{' '}
        <a href="/" className="font-semibold underline underline-offset-4">
          PortfolioForge
        </a>
      </p>
    </div>
  )
  return preview ? page : <AnalyticsProvider portfolioId={portfolio.id}>{page}</AnalyticsProvider>
}
