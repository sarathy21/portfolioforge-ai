'use client'

import { Portfolio } from '@/types/portfolio'
import { Label } from '@/components/ui/label'
import { PORTFOLIO_TEMPLATES } from '@/lib/portfolio-templates'
import { normalizeTemplateId } from '@/lib/template-ids'
import { CheckCircle2, RotateCcw } from 'lucide-react'
import { FONT_IDS, FONT_LABELS, FONT_STACKS, HEX_COLOR_RE, RADIUS_IDS, type ThemeCustom } from '@/lib/theme-custom'
import { FONT_VARIABLE_CLASSES } from '@/components/portfolio/fonts'

interface PanelProps {
  portfolio: Portfolio
  updatePortfolio: (updater: (prev: Portfolio) => Portfolio) => void
}

const ACCENTS = ['purple', 'blue', 'emerald', 'orange', 'rose', 'neutral']
const ACCENT_PRESETS = ['#ff5a36', '#3b5bdb', '#12a150', '#8b5cf6', '#db2777', '#0f766e']
const SURFACE_PRESETS = ['#f2f0eb', '#ffffff', '#eef2ff', '#fdf6e3', '#0e0e10', '#1e293b']
const RADIUS_LABELS: Record<(typeof RADIUS_IDS)[number], string> = { none: 'None', small: 'S', medium: 'M', large: 'L', full: 'Full' }
const SEGMENT =
  'flex-1 cursor-pointer rounded-md px-2 py-1.5 text-center text-[12px] font-medium text-[#344054] has-[:checked]:bg-white has-[:checked]:text-[#4F46E5] has-[:checked]:shadow-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#4F46E5]'

function ColorField({
  label,
  value,
  presets,
  onChange,
}: {
  label: string
  value: string | undefined
  presets: string[]
  onChange: (hex: string) => void
}) {
  const id = `color-${label.toLowerCase().replace(/\s+/g, '-')}`
  return (
    <fieldset className="space-y-2">
      <legend className="text-[13px] font-medium text-[#172033]">{label}</legend>
      <div className="flex flex-wrap items-center gap-2">
        {presets.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => onChange(hex)}
            aria-label={`${label} ${hex}`}
            aria-pressed={value === hex}
            className={`h-7 w-7 rounded-full border border-black/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] ${
              value === hex ? 'ring-2 ring-[#4F46E5] ring-offset-2' : ''
            }`}
            style={{ background: hex }}
          />
        ))}
        <label htmlFor={id} className="ml-auto flex items-center gap-2 text-[12px] text-[#667085]">
          Custom
          <input
            id={id}
            type="color"
            value={value ?? '#ffffff'}
            onChange={(e) => HEX_COLOR_RE.test(e.target.value) && onChange(e.target.value)}
            className="h-8 w-10 cursor-pointer rounded border border-[#E7EAF0] bg-white"
          />
        </label>
      </div>
    </fieldset>
  )
}

export default function DesignPanel({ portfolio, updatePortfolio }: PanelProps) {
  const { specification } = portfolio.content
  const theme = specification.theme

  const updateSpec = (key: string, value: string) => {
    updatePortfolio(prev => {
      const next = { ...prev }
      if (key === 'template') {
        next.content.specification.template = value as any
        next.template = value as any // also update top-level template for renderer mapping
      } else if (key === 'mode') {
        next.content.specification.theme.mode = value as any
      } else if (key === 'accent') {
        next.content.specification.theme.accent = value as any
      }
      return next
    })
  }

  const custom = theme.custom ?? {}
  const density = theme.typography?.density ?? 'comfortable'

  // Immutable updates so the live preview re-renders with the new theme.
  const setTheme = (patch: (t: typeof theme) => typeof theme) =>
    updatePortfolio((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        specification: { ...prev.content.specification, theme: patch(prev.content.specification.theme) },
      },
    }))
  const setCustom = <K extends keyof ThemeCustom>(key: K, value: ThemeCustom[K] | undefined) =>
    setTheme((t) => {
      const next = { ...(t.custom ?? {}), [key]: value }
      if (value === undefined) delete next[key]
      return { ...t, custom: Object.keys(next).length ? next : undefined }
    })
  const setDensity = (value: 'compact' | 'comfortable') =>
    setTheme((t) => ({ ...t, typography: { ...t.typography, density: value } }))
  const resetCustom = () =>
    setTheme((t) => {
      const typography = { ...t.typography }
      delete typography.density
      return { ...t, custom: undefined, typography }
    })

  return (
    <div className="space-y-8 pt-2">
      {/* TEMPLATE GALLERY */}
      <div className="space-y-4">
        <div>
          <Label className="text-[14px] font-semibold text-[#172033]">Template Gallery</Label>
          <p className="text-[12px] text-[#667085] mt-1 leading-relaxed">Switching templates perfectly preserves your content.</p>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
          {PORTFOLIO_TEMPLATES.map(t => {
            // Old portfolios may still store a legacy id; highlight the template it now renders as.
            const isSelected = normalizeTemplateId(specification.template) === t.id
            return (
              <button
                key={t.id}
                onClick={() => updateSpec('template', t.id)}
                className={`relative w-full text-left rounded-xl overflow-hidden transition-all duration-200 border-2 ${
                  isSelected 
                    ? 'border-[#4F46E5] ring-2 ring-[#4F46E5]/10 shadow-sm' 
                    : 'border-transparent bg-[#FFFFFF] hover:border-[#DDE1E8] shadow-[0_1px_3px_rgba(16,24,40,0.02)] hover:shadow-md'
                }`}
              >
                {/* Visual Wireframe Container */}
                <div className="h-32 w-full bg-gray-50 border-b border-gray-100 overflow-hidden relative">
                  {t.wireframe}
                  
                  {isSelected && (
                    <div className="absolute top-2 right-2 bg-[#4F46E5] text-white p-1 rounded-full shadow-sm">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                </div>
                
                {/* Text Metadata */}
                <div className={`p-4 ${isSelected ? 'bg-[#EEF2FF]' : 'bg-[#FFFFFF] border-t border-[#E7EAF0]'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-[#172033]">{t.name}</h4>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#98A2B3] bg-[#F5F6F8] px-2 py-0.5 rounded-sm border border-[#E7EAF0]">
                      {t.category}
                    </span>
                  </div>
                  <p className="text-[12px] text-[#667085] leading-relaxed">
                    {t.description}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>
      
      <div className="h-px w-full bg-[#E7EAF0]" />

      <div className="space-y-3">
        <Label className="text-[13px] text-[#172033]">Theme Mode</Label>
        <div className="flex gap-2">
          <button
            onClick={() => updateSpec('mode', 'light')}
            className={`flex-1 p-3 text-center border rounded-lg transition-all text-[13px] font-medium shadow-[0_1px_2px_rgba(16,24,40,0.02)] ${
              theme.mode === 'light' ? 'border-[#4F46E5] ring-1 ring-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-[#E7EAF0] bg-[#FFFFFF] text-[#344054] hover:bg-[#F7F8FA]'
            }`}
          >
            Light
          </button>
          <button
            onClick={() => updateSpec('mode', 'dark')}
            className={`flex-1 p-3 text-center border rounded-lg transition-all text-[13px] font-medium shadow-[0_1px_2px_rgba(16,24,40,0.02)] ${
              theme.mode === 'dark' ? 'border-[#4F46E5] ring-1 ring-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-[#E7EAF0] bg-[#FFFFFF] text-[#344054] hover:bg-[#F7F8FA]'
            }`}
          >
            Dark
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <Label className="text-[13px] text-[#172033]">Theme Accent</Label>
        <div className="grid grid-cols-3 gap-2">
          {ACCENTS.map(accent => (
            <button
              key={accent}
              onClick={() => updateSpec('accent', accent)}
              className={`capitalize p-2 text-center text-[12px] font-medium border rounded-md transition-all shadow-[0_1px_2px_rgba(16,24,40,0.02)] ${
                theme.accent === accent ? 'border-[#4F46E5] ring-1 ring-[#4F46E5] bg-[#EEF2FF] text-[#4F46E5]' : 'border-[#E7EAF0] bg-[#FFFFFF] text-[#344054] hover:bg-[#F7F8FA]'
              }`}
            >
              {accent}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px w-full bg-[#E7EAF0]" />

      <section aria-labelledby="customise-title" className={`space-y-5 ${FONT_VARIABLE_CLASSES}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 id="customise-title" className="text-[14px] font-semibold text-[#172033]">
            Customise
          </h3>
          <button
            type="button"
            onClick={resetCustom}
            disabled={!theme.custom && !theme.typography?.density}
            className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12px] font-medium text-[#4F46E5] hover:bg-[#EEF2FF] disabled:cursor-not-allowed disabled:text-[#98A2B3] disabled:hover:bg-transparent"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset to template defaults
          </button>
        </div>

        <ColorField label="Accent colour" value={custom.accentColor} presets={ACCENT_PRESETS} onChange={(hex) => setCustom('accentColor', hex)} />
        <ColorField label="Background" value={custom.surface} presets={SURFACE_PRESETS} onChange={(hex) => setCustom('surface', hex)} />
        <p className="-mt-3 text-[11px] text-[#667085]">Text switches to light or dark automatically so it stays readable.</p>

        {(['headingFont', 'bodyFont'] as const).map((key) => (
          <div key={key} className="space-y-1.5">
            <Label htmlFor={`font-${key}`} className="text-[13px] text-[#172033]">
              {key === 'headingFont' ? 'Heading font' : 'Body font'}
            </Label>
            <select
              id={`font-${key}`}
              value={custom[key] ?? ''}
              onChange={(e) => {
                const v = e.target.value
                setCustom(key, (FONT_IDS as readonly string[]).includes(v) ? (v as ThemeCustom[typeof key]) : undefined)
              }}
              className="w-full rounded-md border border-[#E7EAF0] bg-white px-2.5 py-2 text-[13px] text-[#172033] focus-visible:outline-2 focus-visible:outline-[#4F46E5]"
              style={{ fontFamily: custom[key] ? FONT_STACKS[custom[key]!] : undefined }}
            >
              <option value="">Template default</option>
              {FONT_IDS.map((f) => (
                <option key={f} value={f} style={{ fontFamily: FONT_STACKS[f] }}>
                  {FONT_LABELS[f]}
                </option>
              ))}
            </select>
          </div>
        ))}

        <fieldset className="space-y-1.5">
          <legend className="text-[13px] font-medium text-[#172033]">Corner radius</legend>
          <div className="flex gap-1 rounded-lg bg-[#F2F4F7] p-1">
            {RADIUS_IDS.map((r) => (
              <label key={r} className={SEGMENT}>
                <input
                  type="radio"
                  name="portfolio-radius"
                  value={r}
                  checked={custom.radius === r}
                  onChange={() => setCustom('radius', r)}
                  className="sr-only"
                />
                {RADIUS_LABELS[r]}
                {r !== 'none' && r !== 'full' && <span className="sr-only"> ({r})</span>}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-1.5">
          <legend className="text-[13px] font-medium text-[#172033]">Spacing</legend>
          <div className="flex gap-1 rounded-lg bg-[#F2F4F7] p-1">
            {(['comfortable', 'compact'] as const).map((d) => (
              <label key={d} className={SEGMENT}>
                <input
                  type="radio"
                  name="portfolio-density"
                  value={d}
                  checked={density === d}
                  onChange={() => setDensity(d)}
                  className="sr-only"
                />
                {d === 'comfortable' ? 'Comfortable' : 'Compact'}
              </label>
            ))}
          </div>
        </fieldset>
      </section>
    </div>
  )
}
