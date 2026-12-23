import React from 'react'
import { TEMPLATE_IDS, type TemplateId } from './template-ids'

export interface PortfolioTemplateDefinition {
  id: TemplateId
  name: string
  description: string
  category: string
  audience: TemplateAudience[]
  /** One line shown in the gallery. */
  bestFor: string
  tier: 'free' | 'premium'
  isNew: boolean
  wireframe: React.ReactNode
}

/** Templates in this category get their own gallery section and a live demo page. */
export const CATEGORY_3D = '3D Design'

export const TEMPLATE_AUDIENCES = ['Tech', 'Business', 'Creative', 'Academic', 'Students'] as const
export type TemplateAudience = (typeof TEMPLATE_AUDIENCES)[number]

// Small static sketches of each template's real layout, shown in the create flow and the editor.
const DEFINITIONS: Record<TemplateId, Omit<PortfolioTemplateDefinition, 'id'>> = {
  terminal: {
    name: 'Terminal',
    category: 'Developers',
    audience: ['Tech'],
    bestFor: 'Developers and engineers who want a code-first look',
    tier: 'free',
    isNew: false,
    description: 'A code-editor window with tabs, a typed command-prompt intro, JSON skills, a git-log career and repo-style project cards.',
    wireframe: (
      <div className="flex h-full w-full flex-col overflow-hidden bg-[#0E1013] p-2 font-mono">
        <div className="flex flex-1 flex-col overflow-hidden rounded border border-[#2A3039]">
          <div className="flex items-center gap-1 border-b border-[#2A3039] bg-[#161A1F] px-1.5 py-1">
            <span className="h-1 w-1 rounded-full bg-[#FF5F57]" />
            <span className="h-1 w-1 rounded-full bg-[#FEBC2E]" />
            <span className="h-1 w-1 rounded-full bg-[#28C840]" />
            <span className="ml-1 h-1 w-8 rounded-sm bg-[#2A3039]" />
          </div>
          <div className="space-y-1 p-2">
            <div className="text-[7px] leading-none text-[#34d399]">$ whoami</div>
            <div className="h-2.5 w-20 rounded-sm bg-[#E6E8EB]" />
            <div className="h-1 w-14 rounded-sm bg-[#545B66]" />
          </div>
          <div className="grid grid-cols-2 gap-1 px-2">
            <div className="h-6 rounded-sm border border-[#2A3039] bg-[#161A1F] p-1">
              <div className="h-1 w-8 rounded-sm bg-[#34d399]" />
            </div>
            <div className="h-6 rounded-sm border border-[#2A3039] bg-[#161A1F] p-1">
              <div className="h-1 w-6 rounded-sm bg-[#34d399]" />
            </div>
          </div>
        </div>
      </div>
    ),
  },
  executive: {
    name: 'Executive',
    category: 'Corporate',
    audience: ['Business'],
    bestFor: 'Managers, analysts and consultants with solid experience',
    tier: 'free',
    isNew: false,
    description: 'A navy sidebar, serif headings and a structured two-column layout that prints cleanly.',
    wireframe: (
      <div className="flex h-full w-full overflow-hidden bg-[#EEF0F3] p-2">
        <div className="flex w-1/3 flex-col items-center gap-1.5 bg-[#1B2A41] pt-3">
          <div className="h-6 w-6 rounded-full border border-[#B8C2D1]" />
          <div className="h-1 w-8 rounded-sm bg-[#B8C2D1]/60" />
          <div className="h-1 w-6 rounded-sm bg-[#B8C2D1]/60" />
          <div className="h-1 w-7 rounded-sm bg-[#B8C2D1]/60" />
        </div>
        <div className="flex-1 space-y-1.5 bg-white p-2.5">
          <div className="h-2.5 w-3/4 rounded-sm bg-[#1B2433]" style={{ fontFamily: 'serif' }} />
          <div className="h-0.5 w-4 bg-[#1d4ed8]" />
          <div className="mt-2 h-1 w-1/2 rounded-sm bg-[#1B2433]" />
          <div className="h-1 w-full rounded-sm bg-[#DCE0E6]" />
          <div className="h-1 w-5/6 rounded-sm bg-[#DCE0E6]" />
          <div className="mt-1 h-1 w-1/2 rounded-sm bg-[#1B2433]" />
          <div className="h-1 w-full rounded-sm bg-[#DCE0E6]" />
        </div>
      </div>
    ),
  },
  studio: {
    name: 'Studio',
    category: 'Creative',
    audience: ['Creative'],
    bestFor: 'Designers and marketers who lead with their work',
    tier: 'free',
    isNew: false,
    description: 'Oversized editorial type, a skills marquee, an asymmetric numbered work grid and a bold closing call to action.',
    wireframe: (
      <div className="flex h-full w-full flex-col overflow-hidden bg-white p-2">
        <div className="text-[26px] leading-[0.85] font-black tracking-tighter text-black">Aa</div>
        <div className="mt-1 ml-auto h-3 w-2/3 bg-[#7e22ce]" />
        <div className="mt-1.5 grid flex-1 grid-cols-3 gap-1">
          <div className="col-span-3 border-2 border-[#7e22ce] bg-[#7e22ce]" />
          <div className="border-2 border-black shadow-[2px_2px_0_#000]" />
          <div className="col-span-2 border-2 border-black shadow-[2px_2px_0_#000]" />
        </div>
      </div>
    ),
  },
  scholar: {
    name: 'Scholar',
    category: 'Academic',
    audience: ['Academic'],
    bestFor: 'Researchers, teachers and healthcare professionals',
    tier: 'free',
    isNew: false,
    description: 'A journal-style CV: sticky sidebar, serif type, citation-formatted work and a print-ready layout.',
    wireframe: (
      <div className="flex h-full w-full justify-center overflow-hidden bg-[#FBF8F1] pt-3">
        <div className="flex w-1/2 flex-col items-center gap-1">
          <div className="h-2 w-3/4 rounded-sm bg-[#2B2620]" />
          <div className="h-1 w-1/2 rounded-sm bg-[#6B6157]" />
          <div className="mt-2 h-0.5 w-full bg-[#E2DACB]" />
          <div className="h-1 w-full rounded-sm bg-[#CFC5B4]" />
          <div className="h-1 w-full rounded-sm bg-[#CFC5B4]" />
          <div className="h-1 w-5/6 self-start rounded-sm bg-[#CFC5B4]" />
          <div className="mt-1 h-0.5 w-full bg-[#E2DACB]" />
          <div className="h-1 w-full rounded-sm bg-[#CFC5B4]" />
          <div className="h-1 w-4/6 self-start rounded-sm bg-[#CFC5B4]" />
        </div>
      </div>
    ),
  },
  spark: {
    name: 'Spark',
    category: 'Students',
    audience: ['Students', 'Tech'],
    bestFor: 'Students who want education and projects up front',
    tier: 'free',
    isNew: false,
    description: 'Friendly rounded cards in a bento grid that put education and projects first.',
    wireframe: (
      <div className="grid h-full w-full grid-cols-3 grid-rows-3 gap-1 overflow-hidden bg-[#F6F6FB] p-2">
        <div className="col-span-2 row-span-2 rounded-lg bg-gradient-to-br from-[#E9D5FF] to-white p-1.5">
          <div className="h-3 w-3 rounded bg-[#7e22ce]" />
          <div className="mt-1.5 h-2 w-3/4 rounded-sm bg-[#1A1B25]" />
        </div>
        <div className="row-span-2 rounded-lg border border-[#E6E7EF] bg-white p-1">
          <div className="h-1.5 w-full rounded-full bg-[#7e22ce]" />
          <div className="mt-1 h-1.5 w-full rounded-full border border-[#E6E7EF]" />
        </div>
        <div className="rounded-lg border border-[#E6E7EF] bg-white" />
        <div className="col-span-2 flex flex-wrap content-start gap-0.5 rounded-lg border border-[#E6E7EF] bg-white p-1">
          <span className="h-1.5 w-4 rounded-full border border-[#E6E7EF]" />
          <span className="h-1.5 w-5 rounded-full border border-[#E6E7EF]" />
          <span className="h-1.5 w-3 rounded-full border border-[#E6E7EF]" />
        </div>
      </div>
    ),
  },
  crimson: {
    name: 'Crimson',
    category: 'Designer / UI-UX',
    audience: ['Creative'],
    bestFor: 'Designers and UI/UX people who want a photo and their work up front',
    tier: 'free',
    isNew: true,
    description: 'A bold split hero with your photo on a red shape, skill bars, stats and a work grid with cover images.',
    wireframe: (
      <div className="flex h-full w-full flex-col overflow-hidden bg-white">
        <div className="flex items-center gap-1 border-b border-[#e4e4e7] px-2 py-1">
          <span className="h-2 w-2 rounded-sm bg-[#e11d2e]" />
          <span className="ml-auto h-1 w-3 rounded-sm bg-[#c9c9cf]" />
          <span className="h-1 w-3 rounded-sm bg-[#c9c9cf]" />
          <span className="h-1 w-3 rounded-sm bg-[#c9c9cf]" />
        </div>
        <div className="flex flex-1 items-center gap-2 p-2">
          <div className="flex-1 space-y-1">
            <div className="h-1 w-6 rounded-sm bg-[#17171a]" />
            <div className="flex gap-1">
              <div className="h-2.5 w-4 rounded-sm bg-[#17171a]" />
              <div className="h-2.5 w-9 rounded-sm bg-[#e11d2e]" />
            </div>
            <div className="h-1.5 w-10 rounded-sm bg-[#e11d2e]" />
            <div className="h-1 w-full rounded-sm bg-[#dcdce0]" />
            <div className="h-1 w-4/5 rounded-sm bg-[#dcdce0]" />
            <div className="flex gap-1 pt-0.5">
              <span className="h-2 w-6 rounded-sm bg-[#e11d2e]" />
              <span className="h-2 w-5 rounded-sm border border-[#17171a]" />
            </div>
          </div>
          <div className="relative h-16 w-12 shrink-0">
            <div className="absolute inset-x-1 top-2 bottom-0 rotate-6 rounded bg-[#e11d2e]" />
            <div className="absolute inset-0 rounded bg-[#e9e6e1]" />
          </div>
        </div>
      </div>
    ),
  },
  ruby: {
    name: 'Ruby',
    category: 'Designer / UI-UX',
    audience: ['Creative'],
    bestFor: 'Designers and creatives who want a clean, light page with a strong photo',
    tier: 'free',
    isNew: true,
    description: 'A soft light page: your photo on a red shape, skill cards with progress bars, an about block with stats, project cards and a dark call-to-action banner.',
    wireframe: (
      <div className="flex h-full w-full flex-col overflow-hidden bg-[#f6f6f8]">
        <div className="flex items-center gap-1 px-2 py-1">
          <span className="h-2 w-2 rounded-sm bg-[#dc1430]" />
          <span className="h-1 w-5 rounded-sm bg-[#17171a]" />
          <span className="ml-auto h-1 w-3 rounded-sm bg-[#c9c9cf]" />
          <span className="h-1 w-3 rounded-sm bg-[#c9c9cf]" />
          <span className="h-2 w-5 rounded-full bg-[#dc1430]" />
        </div>
        <div className="flex flex-1 items-center gap-2 px-2">
          <div className="flex-1 space-y-1">
            <div className="h-1 w-5 rounded-sm bg-[#8a8a93]" />
            <div className="flex gap-1">
              <div className="h-2.5 w-6 rounded-sm bg-[#17171a]" />
              <div className="h-2.5 w-6 rounded-sm bg-[#dc1430]" />
            </div>
            <div className="h-1.5 w-10 rounded-sm bg-[#55555e]" />
            <div className="flex gap-1 pt-0.5">
              <span className="h-2 w-6 rounded-full bg-[#dc1430]" />
              <span className="h-2 w-5 rounded-full border border-[#c9c9cf] bg-white" />
            </div>
          </div>
          <div className="relative h-14 w-12 shrink-0">
            <div className="absolute inset-y-1 right-0 w-8 -skew-x-6 rounded bg-[#dc1430]" />
            <div className="absolute inset-y-0 left-0 w-9 rounded bg-[#d9d6d1]" />
          </div>
        </div>
        <div className="flex gap-1 bg-white px-2 py-1.5">
          <span className="h-4 flex-1 rounded-sm border border-[#ececf0]" />
          <span className="h-4 flex-1 rounded-sm border border-[#ececf0]" />
          <span className="h-4 flex-1 rounded-sm border border-[#ececf0]" />
          <span className="h-4 flex-1 rounded-sm border border-[#ececf0]" />
        </div>
      </div>
    ),
  },
  request: {
    name: 'Request',
    category: 'Personal brand',
    audience: ['Tech', 'Creative'],
    bestFor: 'Developers and makers who want a personal, story-led page with a clear journey',
    tier: 'premium',
    isNew: true,
    description: 'The sarathy.me design: a floating pill nav, an arch portrait with lime accents, numbered chapters in bento cards, a git-log journey and a travelling progress bar.',
    wireframe: (
      <div className="flex h-full w-full flex-col overflow-hidden bg-[#F5F6FA]">
        <div className="mx-auto mt-1.5 h-2 w-16 rounded-full border border-[#DCDFEC] bg-white" />
        <div className="flex flex-1 items-center gap-2 px-2">
          <div className="flex-1 space-y-1">
            <div className="h-2.5 w-12 rounded-sm bg-[#0E1330]" />
            <div className="relative h-2.5 w-9">
              <div className="absolute inset-x-0 bottom-0 h-1.5 bg-[#D6F25B]" />
            </div>
            <div className="h-1 w-14 rounded-sm bg-[#55597A]" />
            <div className="mt-1 h-2 w-8 rounded-full bg-[#3B3BFF]" />
          </div>
          <div className="relative h-14 w-11 shrink-0">
            <div className="absolute inset-0 -rotate-6 rounded-t-full bg-[#3B3BFF]" />
            <div className="absolute inset-0 rounded-t-full border border-[#0E1330] bg-[#E8E9F5]" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1 border-t border-[#DCDFEC] bg-white px-2 py-1.5">
          <span className="h-3 rounded-sm border border-[#DCDFEC] bg-[#F5F6FA]" />
          <span className="h-3 rounded-sm border border-[#DCDFEC] bg-[#F5F6FA]" />
          <span className="h-3 rounded-sm border border-[#DCDFEC] bg-[#F5F6FA]" />
        </div>
      </div>
    ),
  },
  prestige: {
    name: 'Prestige',
    category: 'Premium',
    audience: ['Business', 'Creative'],
    bestFor: 'Senior professionals, consultants and freelancers who want a high-end, client-ready page',
    tier: 'premium',
    isNew: true,
    description: 'A premium dark-and-gold editorial page: a large serif name, a framed portrait, a real-numbers strip, alternating project showcases and a gold timeline.',
    wireframe: (
      <div className="flex h-full w-full flex-col overflow-hidden bg-[#0B0B0D]">
        <div className="flex items-center justify-between border-b border-[#2A2A30] px-2 py-1">
          <span className="h-2.5 w-2.5 rounded-full border border-[#D4B25F]" />
          <span className="h-1 w-10 rounded-sm bg-[#2A2A30]" />
        </div>
        <div className="flex flex-1 items-center gap-2 px-2.5">
          <div className="flex-1 space-y-1">
            <div className="h-px w-5 bg-[#D4B25F]" />
            <div className="h-2.5 w-14 rounded-sm bg-[#F4F1EA]" />
            <div className="h-2.5 w-10 rounded-sm bg-[#D4B25F]" />
            <div className="h-1 w-12 rounded-sm bg-[#5A574F]" />
          </div>
          <div className="relative h-14 w-11 shrink-0">
            <div className="absolute inset-0 translate-x-1 translate-y-1 border border-[#D4B25F]/60" />
            <div className="absolute inset-0 border border-[#2A2A30] bg-[#1C1C21]" />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-1 border-t border-[#2A2A30] px-2 py-1.5">
          <span className="h-2 border-l border-[#2A2A30] bg-[#D4B25F]/70" />
          <span className="h-2 border-l border-[#2A2A30] bg-[#D4B25F]/70" />
          <span className="h-2 border-l border-[#2A2A30] bg-[#D4B25F]/70" />
          <span className="h-2 border-l border-[#2A2A30] bg-[#D4B25F]/70" />
        </div>
      </div>
    ),
  },
  crew: {
    name: 'Crew 3D',
    category: CATEGORY_3D,
    audience: ['Tech', 'Creative'],
    bestFor: 'Makers who want a page that builds itself in front of the visitor',
    tier: 'premium',
    isNew: true,
    description: 'A live crew of cursors assembles the page as you scroll, around a pinned 3D stack that pulls apart layer by layer.',
    wireframe: (
      <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#07070b]">
        <div className="text-[26px] font-black leading-none tracking-tight text-[#ff4a1c]">PORTFOLIO</div>
        <div className="mt-1 h-1.5 w-12 rounded bg-[#f4f1ec]" />
        <div className="absolute top-3 left-3 rounded bg-[#4fd1e8] px-1 text-[6px] font-bold text-[#07070b]">Copy</div>
        <div className="absolute right-3 top-8 rounded bg-[#ffd83d] px-1 text-[6px] font-bold text-[#07070b]">Layout</div>
        <div className="absolute bottom-3 left-8 rounded bg-[#52d98a] px-1 text-[6px] font-bold text-[#07070b]">Test</div>
      </div>
    ),
  },
  journey3d: {
    name: 'Journey 3D',
    category: CATEGORY_3D,
    audience: ['Tech', 'Creative'],
    bestFor: 'Developers and makers who want their story told as a scroll-driven 3D journey',
    tier: 'premium',
    isNew: true,
    description: 'The sarathy.me 3D journey: scroll past a motherboard, project windows, stack layers and a git-log timeline, and click any card to open it.',
    wireframe: (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#F5F6FA]">
        <div className="absolute top-1.5 h-2 w-16 rounded-full border border-[#DCDFEC] bg-white" />
        <div className="absolute h-px w-[120%] -rotate-12 bg-[#3B3BFF]/40" />
        <div className="relative h-10 w-10 rotate-12 rounded-lg bg-[#3B3BFF] shadow-lg">
          <div className="absolute -inset-2 -rotate-45 rounded-full border border-[#D6F25B]" />
        </div>
        <div className="absolute bottom-3 left-3 h-6 w-9 -rotate-6 rounded bg-[#0E1330]" />
        <div className="absolute top-6 right-3 h-6 w-9 rotate-6 rounded border border-[#DCDFEC] bg-white" />
      </div>
    ),
  },
  cobalt: {
    name: 'Cobalt',
    category: 'Designer / UI-UX',
    audience: ['Creative'],
    bestFor: 'Designers who want a bold, editorial page with a strong photo',
    tier: 'free',
    isNew: true,
    description: 'A sharp blue-and-black page: a black-and-white photo on a blue block, oversized type, a dark stats band, captioned work tiles and a call-to-action footer.',
    wireframe: (
      <div className="flex h-full w-full flex-col overflow-hidden bg-[#f8f9fc]">
        <div className="flex flex-1 items-center gap-2 px-2">
          <div className="flex-1 space-y-1">
            <div className="h-2.5 w-8 bg-[#0b4ff5]" />
            <div className="h-2.5 w-12 bg-[#0c0e13]" />
            <div className="h-1 w-10 bg-[#8a8d98]" />
          </div>
          <div className="relative h-14 w-12 shrink-0">
            <div className="absolute inset-y-0 right-0 w-8 bg-[#0b4ff5]" />
            <div className="absolute bottom-0 left-0 h-12 w-8 bg-[#7d7f86]" />
          </div>
        </div>
        <div className="flex justify-around bg-[#101217] py-1.5">
          <span className="h-1.5 w-4 bg-[#6f95ff]" />
          <span className="h-1.5 w-4 bg-[#6f95ff]" />
          <span className="h-1.5 w-4 bg-[#6f95ff]" />
        </div>
        <div className="flex gap-1 px-2 py-1.5">
          <span className="h-3 flex-1 bg-[#101217]" />
          <span className="h-3 flex-1 bg-[#101217]" />
          <span className="h-3 flex-1 bg-[#101217]" />
        </div>
      </div>
    ),
  },
  nebula: {
    name: 'Nebula',
    category: 'Developer',
    audience: ['Tech', 'Students'],
    bestFor: 'Developers, engineers and CS students who want a modern dark look',
    tier: 'premium',
    isNew: true,
    description: 'A dark developer page: your photo on a glowing circle, a code card with your own details, skill bars and numbered project cards.',
    wireframe: (
      <div className="flex h-full w-full flex-col overflow-hidden bg-[#070714]">
        <div className="flex items-center gap-1 border-b border-[#262650] px-2 py-1">
          <span className="h-1.5 w-4 rounded-sm bg-[#7c5cff]" />
          <span className="ml-auto h-1 w-3 rounded-sm bg-[#3a3a6b]" />
          <span className="h-1 w-3 rounded-sm bg-[#3a3a6b]" />
          <span className="h-2 w-5 rounded-sm bg-[#7c5cff]" />
        </div>
        <div className="flex flex-1 items-center gap-2 p-2">
          <div className="flex-1 space-y-1">
            <div className="h-1 w-6 rounded-sm bg-[#2b2460]" />
            <div className="flex gap-1">
              <div className="h-2.5 w-5 rounded-sm bg-[#f4f4fb]" />
              <div className="h-2.5 w-7 rounded-sm bg-[#7c5cff]" />
            </div>
            <div className="h-1 w-4/5 rounded-sm bg-[#3a3a6b]" />
            <div className="flex gap-1 pt-0.5">
              <span className="h-2 w-6 rounded-sm bg-[#7c5cff]" />
              <span className="h-2 w-5 rounded-sm border border-[#a7a9c4]" />
            </div>
            <div className="flex gap-0.5 pt-0.5">
              <span className="h-2 w-2 rounded-sm bg-[#5a2d1a]" />
              <span className="h-2 w-2 rounded-sm bg-[#1a3f5a]" />
              <span className="h-2 w-2 rounded-sm bg-[#5a511a]" />
            </div>
          </div>
          <div className="relative h-14 w-14 shrink-0">
            <div className="absolute inset-0 rounded-full bg-[#7c5cff] opacity-60 blur-[3px]" />
            <div className="absolute inset-1 rounded-full bg-[#1c1c3d]" />
            <div className="absolute -right-1 bottom-0 h-5 w-7 rounded-sm border border-[#2c2c58] bg-[#0d0d20]" />
          </div>
        </div>
      </div>
    ),
  },
  bento: {
    name: 'Bento Profile',
    category: 'Students',
    audience: ['Students'],
    bestFor: 'Freshers with thin experience',
    tier: 'free',
    isNew: true,
    description: 'A grid of rounded tiles: intro, skills, a featured project and links on one screen.',
    wireframe: (
      <div className="grid h-full w-full grid-cols-4 grid-rows-3 gap-1 overflow-hidden bg-[#f2f0eb] p-2">
        <div className="col-span-2 row-span-2 flex flex-col justify-between rounded-lg bg-white p-1.5">
          <div className="h-3 w-3 rounded bg-[#7e22ce]" />
          <div className="space-y-0.5">
            <div className="h-2 w-3/4 rounded-sm bg-[#17171a]" />
            <div className="h-1 w-1/2 rounded-sm bg-[#8a8a93]" />
          </div>
          <div className="h-1.5 w-5 rounded-sm bg-[#17171a]" />
        </div>
        <div className="rounded-lg bg-[#dfe9ff]" />
        <div className="rounded-lg bg-[#17171a]" />
        <div className="col-span-2 flex flex-wrap content-start gap-0.5 rounded-lg bg-white p-1">
          <span className="h-1.5 w-4 rounded-sm bg-[#f2f0eb]" />
          <span className="h-1.5 w-5 rounded-sm bg-[#f2f0eb]" />
          <span className="h-1.5 w-3 rounded-sm bg-[#f2f0eb]" />
        </div>
        <div className="col-span-2 rounded-lg bg-[#7e22ce]" />
        <div className="rounded-lg bg-[#ffe9c7]" />
        <div className="rounded-lg bg-white" />
      </div>
    ),
  },
  lumina: {
    name: 'Lumina',
    category: 'Designer / Creative',
    audience: ['Creative'],
    bestFor: 'Designers, UI/UX leads and creatives who want an airy glassmorphic showcase',
    tier: 'free',
    isNew: true,
    description: 'An airy lavender-white page with soft glass cards, concentric rings around your portrait, a 3-column work grid, expertise tiles and a numbered journey.',
    wireframe: (
      <div className="flex h-full w-full flex-col overflow-hidden bg-[#f8f7fc]">
        <div className="flex items-center gap-1 border-b border-[#e5e2f3] bg-white/80 px-2 py-1">
          <span className="h-2 w-2 rounded-sm bg-[#7c5cff]" />
          <span className="h-1 w-6 rounded-sm bg-[#141226]" />
          <span className="ml-auto h-1 w-3 rounded-sm bg-[#a8a4c4]" />
          <span className="h-1 w-3 rounded-sm bg-[#a8a4c4]" />
          <span className="h-2 w-5 rounded-md border border-[#d6d1ed] bg-white" />
        </div>
        <div className="flex flex-1 items-center gap-2 px-2 py-1.5">
          <div className="flex-1 space-y-1">
            <div className="h-1.5 w-6 rounded-full border border-[#e5e2f3] bg-white" />
            <div className="h-2.5 w-12 rounded-sm bg-[#141226]" />
            <div className="h-1.5 w-10 rounded-sm bg-[#7c5cff]" />
            <div className="flex gap-1 pt-0.5">
              <span className="h-2 w-7 rounded-md bg-[#7c5cff]" />
              <span className="h-2 w-6 rounded-md border border-[#d6d1ed] bg-white" />
            </div>
          </div>
          <div className="relative flex h-12 w-14 shrink-0 items-center justify-center">
            <div className="h-10 w-10 rounded-full border border-[#dcd6f7] bg-white/80 p-1">
              <div className="h-full w-full rounded-full bg-[#e9e4fa]" />
            </div>
            <div className="absolute -right-0.5 bottom-0 h-4 w-6 rounded border border-[#e5e2f3] bg-white/90 shadow-xs" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1 px-2 pb-1.5">
          <span className="h-4 rounded border border-[#e5e2f3] bg-white" />
          <span className="h-4 rounded border border-[#e5e2f3] bg-white" />
          <span className="h-4 rounded border border-[#e5e2f3] bg-white" />
        </div>
      </div>
    ),
  },
}

export const PORTFOLIO_TEMPLATES: PortfolioTemplateDefinition[] = TEMPLATE_IDS.map((id) => ({ id, ...DEFINITIONS[id] }))
