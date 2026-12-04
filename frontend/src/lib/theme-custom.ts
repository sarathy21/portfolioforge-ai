// Shared portfolio customisation: allowed values, validation and the colour maths that keeps text readable.
// Pure TypeScript, safe to import from the server schema, the renderer and the editor.

export const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/

export const FONT_IDS = [
  'geist',
  'inter',
  'plus-jakarta-sans',
  'space-grotesk',
  'playfair-display',
  'fraunces',
  'jetbrains-mono',
  'dm-serif-display',
] as const
export type FontId = (typeof FONT_IDS)[number]

export const FONT_LABELS: Record<FontId, string> = {
  geist: 'Geist',
  inter: 'Inter',
  'plus-jakarta-sans': 'Plus Jakarta Sans',
  'space-grotesk': 'Space Grotesk',
  'playfair-display': 'Playfair Display',
  fraunces: 'Fraunces',
  'jetbrains-mono': 'JetBrains Mono',
  'dm-serif-display': 'DM Serif Display',
}

/** CSS font stacks. The variables are defined by next/font (root layout and components/portfolio/fonts.ts). */
export const FONT_STACKS: Record<FontId, string> = {
  geist: 'var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif',
  inter: 'var(--font-inter), ui-sans-serif, system-ui, sans-serif',
  'plus-jakarta-sans': 'var(--font-plus-jakarta), ui-sans-serif, system-ui, sans-serif',
  'space-grotesk': 'var(--font-space-grotesk), ui-sans-serif, system-ui, sans-serif',
  'playfair-display': 'var(--font-playfair), Georgia, serif',
  fraunces: 'var(--font-fraunces), Georgia, serif',
  'jetbrains-mono': 'var(--font-jetbrains-mono), ui-monospace, monospace',
  'dm-serif-display': 'var(--font-dm-serif), Georgia, serif',
}

export const RADIUS_IDS = ['none', 'small', 'medium', 'large', 'full'] as const
export type RadiusId = (typeof RADIUS_IDS)[number]

/** Corner radius for cards and tiles. "full" stays a large finite radius so big tiles keep a usable shape. */
export const RADIUS_VALUES: Record<RadiusId, string> = {
  none: '0px',
  small: '6px',
  medium: '14px',
  large: '24px',
  full: '40px',
}

export interface ThemeCustom {
  accentColor?: string
  headingFont?: FontId
  bodyFont?: FontId
  radius?: RadiusId
  surface?: string
}

// ---- Colour maths (WCAG 2.x relative luminance) ----

function channels(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
}

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Linear blend of two hex colours; t = 1 returns `a`. */
export function mixHex(a: string, b: string, t: number): string {
  const ca = channels(a)
  const cb = channels(b)
  return (
    '#' +
    ca
      .map((v, i) => Math.round((v * t + cb[i] * (1 - t)) * 255).toString(16).padStart(2, '0'))
      .join('')
  )
}

/** Moves `color` towards `toward` until it reaches `min` contrast against every background. */
export function ensureContrast(color: string, backgrounds: string[], toward: string, min = 4.5): string {
  for (let t = 1; t >= 0; t -= 0.05) {
    const candidate = mixHex(color, toward, t)
    if (backgrounds.every((bg) => contrastRatio(candidate, bg) >= min)) return candidate
  }
  return toward
}

const DARK_TEXT = '#17171a'
const LIGHT_TEXT = '#f5f5f7'

/** Mode implied by a background colour: whichever text colour reads better on it. */
export function modeForSurface(surface: string): 'light' | 'dark' {
  return contrastRatio(DARK_TEXT, surface) >= contrastRatio(LIGHT_TEXT, surface) ? 'light' : 'dark'
}

// Typical card colours in each mode, used so accent and muted text also read on tiles, not just the page.
const LIGHT_REFS = ['#ffffff', '#f2f0eb']
const DARK_REFS = ['#1c1c22', '#0e0e10']

export interface ResolvedTheme {
  /** Mode the template should render in (a custom surface can force it). */
  mode: 'light' | 'dark'
  /** CSS custom properties to set on the portfolio root. Only validated values ever reach this object. */
  vars: Record<string, string>
}

/**
 * Turns the stored theme into CSS variables. `namedAccent` is the template-safe colour for the named accent.
 * Values that fail validation are ignored here too, so a bad stored value can never reach a style attribute.
 */
export function resolveTheme(
  mode: 'light' | 'dark',
  namedAccent: string,
  custom: ThemeCustom | undefined,
  density: string | undefined
): ResolvedTheme {
  const surface = custom?.surface && HEX_COLOR_RE.test(custom.surface) ? custom.surface.toLowerCase() : undefined
  const effectiveMode = surface ? modeForSurface(surface) : mode
  const refs = [...(effectiveMode === 'dark' ? DARK_REFS : LIGHT_REFS), ...(surface ? [surface] : [])]
  const text = effectiveMode === 'dark' ? LIGHT_TEXT : DARK_TEXT
  const vars: Record<string, string> = {}

  const rawAccent = custom?.accentColor && HEX_COLOR_RE.test(custom.accentColor) ? custom.accentColor.toLowerCase() : undefined
  // Accent used as text must reach 4.5:1 on the page and on tiles; fills keep the exact chosen colour.
  const accent = rawAccent ? ensureContrast(rawAccent, refs, text) : namedAccent
  const fill = rawAccent ?? namedAccent
  vars['--portfolio-accent'] = accent
  vars['--portfolio-accent-fill'] = fill
  vars['--portfolio-on-accent'] = contrastRatio('#ffffff', accent) >= contrastRatio('#111111', accent) ? '#ffffff' : '#111111'
  vars['--portfolio-on-accent-fill'] = contrastRatio('#ffffff', fill) >= contrastRatio('#111111', fill) ? '#ffffff' : '#111111'
  vars['--portfolio-accent-soft'] = `color-mix(in srgb, ${accent} 14%, transparent)`

  if (surface) {
    vars['--portfolio-surface'] = surface
    vars['--portfolio-ink'] = text
    vars['--portfolio-muted'] = ensureContrast(mixHex(text, surface, 0.6), refs, text)
  }
  if (custom?.headingFont && FONT_STACKS[custom.headingFont]) {
    vars['--portfolio-font-heading'] = FONT_STACKS[custom.headingFont]
  }
  if (custom?.bodyFont && FONT_STACKS[custom.bodyFont]) {
    vars['--portfolio-font-body'] = FONT_STACKS[custom.bodyFont]
  }
  if (custom?.radius && RADIUS_VALUES[custom.radius]) {
    vars['--portfolio-radius'] = RADIUS_VALUES[custom.radius]
  }
  vars['--portfolio-density'] = density === 'compact' ? '0.7' : '1'

  return { mode: effectiveMode, vars }
}
