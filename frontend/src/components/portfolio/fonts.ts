import { Caveat, DM_Serif_Display, Fraunces, Inter, JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google'

// Curated fonts for theme.custom. Geist and Playfair Display come from the root layout.
// Only Plus Jakarta Sans (Bento's default) is preloaded; the rest download only when a portfolio uses them.
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap', preload: false })
const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
  weight: ['400', '500', '600', '700', '800'],
})
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk', display: 'swap', preload: false })
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-fraunces', display: 'swap', preload: false })
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono', display: 'swap', preload: false })
const dmSerif = DM_Serif_Display({ subsets: ['latin'], variable: '--font-dm-serif', display: 'swap', weight: '400', preload: false })

/** Handwriting accent used by Crimson, Ruby and Cobalt for one short note. Use as `[font-family:var(--font-script),cursive]`. */
export const scriptFont = Caveat({ subsets: ['latin'], variable: '--font-script', display: 'swap', weight: ['600'], preload: false })

/** Class names that define every curated font variable; apply once on a wrapping element. */
export const FONT_VARIABLE_CLASSES = [inter, plusJakarta, spaceGrotesk, fraunces, jetbrainsMono, dmSerif]
  .map((f) => f.variable)
  .join(' ')
