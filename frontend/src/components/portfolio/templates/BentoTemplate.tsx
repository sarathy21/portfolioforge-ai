import type React from 'react'
import { ArrowUpRight, Award, Globe, Mail, MapPin } from 'lucide-react'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  SECTION_LABELS,
  dateRange,
  initials,
  joinText,
  preparePortfolio,
  type ContactLink,
  type PreparedPortfolio,
} from '../shared'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'
import { BentoNav, ContactForm, CountUp, Reveal } from './bento-client'

// Bento Profile: a first screen of tiles built only from the portfolio's data, then the sections as tiles.

const PALETTE = {
  light: {
    page: '#f2f0eb', tile: '#ffffff', ink: '#17171a', muted: '#55555e', chip: '#f2f0eb',
    hiBg: '#17171a', hiInk: '#ffffff', hiMuted: '#a5a5b0',
    locBg: '#dfe9ff', locInk: '#2847a8', eduBg: '#ffe9c7', eduInk: '#8a5a12',
  },
  dark: {
    page: '#0e0e10', tile: '#1c1c22', ink: '#f5f5f7', muted: '#a5a5b0', chip: '#2a2a32',
    hiBg: '#2a2a32', hiInk: '#ffffff', hiMuted: '#b8b8c2',
    locBg: '#1a2236', locInk: '#9fb4f5', eduBg: '#2e2414', eduInk: '#f0c27a',
  },
}

const D = (rem: number) => `calc(${rem}rem*var(--portfolio-density,1))`
// Shape and hover only; each tile sets exactly one background so classes never compete.
const SHAPE = 'min-w-0 rounded-[var(--portfolio-radius,28px)] p-[var(--b-pad)]'
// Hover (pointer devices only): lift, a slight tilt, and an accent ring that follows the cursor.
// --mx/--my/--rx/--ry are set by <Reveal>. The ring is border-only, so text contrast never changes.
const LIFT =
  'relative motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:[transform:perspective(900px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))_translateY(-4px)] ' +
  'after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:p-[2px] after:opacity-0 after:transition-opacity after:duration-300 hover:after:opacity-100 motion-reduce:after:hidden ' +
  'after:[background:radial-gradient(260px_circle_at_var(--mx,-999px)_var(--my,-999px),var(--portfolio-accent-fill),transparent_70%)] ' +
  'after:[mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]'
const COLOR_TILE = `${SHAPE} ${LIFT}`
const TILE = `${COLOR_TILE} bg-[var(--b-tile)]`
const LABEL = 'text-[13px] font-semibold'
const HEADING = '[font-family:var(--tpl-heading)] font-extrabold tracking-[-0.03em]'
const CHIP_SHAPE = 'rounded-[calc(var(--portfolio-radius,28px)*0.43)] px-3.5 py-2 text-[14px] font-semibold'
const CHIP = `${CHIP_SHAPE} bg-[var(--b-chip)]`
const BUTTON = 'inline-flex items-center rounded-[calc(var(--portfolio-radius,28px)*0.5)] px-5 py-3 text-[15px] font-bold'

// Literal class names so Tailwind generates them. 2 columns from 640px, 4 from 1024px.
const SPAN2: Record<number, string> = { 1: '@min-[40rem]:col-span-1', 2: '@min-[40rem]:col-span-2' }
const SPAN4: Record<number, string> = {
  1: '@min-[64rem]:col-span-1',
  2: '@min-[64rem]:col-span-2',
  3: '@min-[64rem]:col-span-3',
  4: '@min-[64rem]:col-span-4',
}

const AVAILABILITY_RE = /\b(open to|looking for|available for|seeking)\s+([^.,;!?\n]{2,40}?)(?=[.,;!?\n]|$)/i

/** Badge text only when the person says they are available; never invented. */
export function availability(...sources: Array<string | null>): string | null {
  for (const s of sources) {
    const m = s?.match(AVAILABILITY_RE)
    if (m) return (m[1] + ' ' + m[2]).replace(/^./, (c) => c.toUpperCase()).trim()
  }
  return null
}

function firstSentence(value: string | null): string | null {
  if (!value) return null
  const m = value.match(/^.{20,220}?[.!?](?=\s|$)/)
  if (m) return m[0]
  return value.length <= 220 ? value : value.slice(0, value.lastIndexOf(' ', 217)) + '…'
}

interface Tile {
  key: string
  width: 1 | 2
  node: (span: string) => React.ReactNode
}

/**
 * Packs tiles beside the 2×2 intro (two rows of 2 columns) and then into rows of 4, so no row has a hole.
 * When nothing fits the rest of a row, the tiles already in it widen to fill it.
 */
export function packTiles(widths: Array<1 | 2>): { order: number[]; span4: number[]; span2: number[]; introRows: 1 | 2 } {
  const queue = widths.map((w, i) => ({ w, i }))
  const order: number[] = []
  const span4: number[] = []
  let rowIndex = 0
  let besideIntroRows = 0
  while (queue.length) {
    const cap = rowIndex < 2 ? 2 : 4
    const row: number[] = []
    let rem = cap
    for (let k = 0; k < queue.length && rem > 0; ) {
      if (queue[k].w <= rem) {
        const [t] = queue.splice(k, 1)
        row.push(order.length)
        order.push(t.i)
        span4.push(t.w)
        rem -= t.w
      } else k++
    }
    // Widen the row's tiles, last first, until the row is full.
    for (let j = row.length - 1; rem > 0; j = j === 0 ? row.length - 1 : j - 1) {
      span4[row[j]] += 1
      rem -= 1
    }
    if (rowIndex < 2) besideIntroRows++
    rowIndex++
  }
  // Two columns, same order: a wide tile after a lone narrow one widens that narrow tile.
  const span2: number[] = []
  let open = false // a narrow tile is waiting for a partner on the current row
  order.forEach((i, pos) => {
    if (widths[i] === 2) {
      if (open) span2[pos - 1] = 2
      span2[pos] = 2
      open = false
    } else {
      span2[pos] = 1
      open = !open
    }
  })
  if (open) span2[order.length - 1] = 2
  return { order, span4, span2, introRows: besideIntroRows >= 2 ? 2 : 1 }
}

const GITHUB_PATH =
  'M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5a3 3 0 0 0-.9-2.3c3-.3 6-1.5 6-6.5a5 5 0 0 0-1.4-3.5 4.7 4.7 0 0 0-.1-3.5s-1.1-.3-3.6 1.4a12.3 12.3 0 0 0-6.4 0C6.1 1.4 5 1.7 5 1.7a4.7 4.7 0 0 0-.1 3.5A5 5 0 0 0 3.5 8.7c0 5 3 6.2 6 6.5a3 3 0 0 0-.9 2.3V21'

function LinkIcon({ k }: { k: ContactLink['key'] }) {
  if (k === 'email') return <Mail className="h-5 w-5" aria-hidden="true" />
  if (k === 'website') return <Globe className="h-5 w-5" aria-hidden="true" />
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      {k === 'github' ? (
        <path d={GITHUB_PATH} />
      ) : (
        <>
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" />
        </>
      )}
    </svg>
  )
}

function SectionTitle({ id }: { id: SectionId }) {
  return (
    <h2 id={`${id}-title`} className={`${HEADING} mb-4 text-[22px]`}>
      {SECTION_LABELS[id]}
    </h2>
  )
}

function Experience({ data }: { data: PreparedPortfolio }) {
  return (
    <ol className="relative space-y-6 border-l-2 border-[var(--b-chip)] pl-6">
      {data.experience.map((e, i) => {
        const range = dateRange(e.startDate, e.endDate)
        const at = joinText([e.role ? e.company : null, e.location])
        return (
          <li key={i} className="relative">
            <span
              className="absolute top-1.5 -left-[calc(1.5rem+7px)] h-3 w-3 rounded-full border-2 border-[var(--b-tile)] bg-[var(--portfolio-accent-fill)]"
              aria-hidden="true"
            />
            <h3 className="text-[17px] font-bold">{e.role || e.company}</h3>
            {at && <p className="text-[15px]">{at}</p>}
            {range && <p className="text-[14px] text-[var(--b-muted)]">{range}</p>}
            {e.description && <p className="mt-2 max-w-[70ch] text-[15px] leading-relaxed text-[var(--b-muted)]">{e.description}</p>}
            {e.achievements.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-relaxed marker:text-[var(--portfolio-accent)]">
                {e.achievements.map((a, j) => (
                  <li key={j}>{a}</li>
                ))}
              </ul>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function Projects({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="gap-[var(--b-gap)] @min-[40rem]:columns-2 @min-[64rem]:columns-3">
      {data.projects.map((p, i) => (
        <Reveal as="li" i={i} key={p.name} className="mb-[var(--b-gap)] break-inside-avoid">
         <div className={TILE}>
          <h3 className={`${HEADING} text-[20px]`}>{p.name}</h3>
          {p.description && <p className="mt-2 text-[15px] leading-relaxed text-[var(--b-muted)]">{p.description}</p>}
          {p.technologies.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies">
              {p.technologies.map((t) => (
                <li key={t} className="rounded-full bg-[var(--b-chip)] px-2.5 py-1 text-[12px] font-semibold">
                  {t}
                </li>
              ))}
            </ul>
          )}
          {(p.url || p.github) && (
            <p className="mt-4 flex flex-wrap gap-3 text-[14px] font-bold">
              <ProjectAnchor project={p} kind="url" className="text-[var(--portfolio-accent)] underline underline-offset-4">
                Live site
              </ProjectAnchor>
              <ProjectAnchor project={p} kind="github" className="underline underline-offset-4">
                Source code
              </ProjectAnchor>
            </p>
          )}
         </div>
        </Reveal>
      ))}
    </ul>
  )
}

function Education({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="space-y-4">
      {data.education.map((e, i) => {
        const degree = joinText([e.degree, e.field], ' in ')
        const meta = joinText([degree ? e.institution : null, dateRange(e.startDate, e.endDate)], ' · ')
        return (
          <li key={i}>
            <h3 className="text-[17px] font-bold">{degree ?? e.institution}</h3>
            {meta && <p className="text-[15px] text-[var(--b-muted)]">{meta}</p>}
          </li>
        )
      })}
    </ul>
  )
}

function Certifications({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="space-y-3">
      {data.certifications.map((c, i) => (
        <li key={i} className="flex gap-3">
          <Award className="mt-0.5 h-5 w-5 shrink-0 text-[var(--portfolio-accent)]" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="text-[16px] font-bold">
              {c.credentialUrl ? (
                <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className="underline underline-offset-4">
                  {c.name}
                </TrackedLink>
              ) : (
                c.name
              )}
            </h3>
            {joinText([c.issuer, c.date], ' · ') && <p className="text-[14px] text-[var(--b-muted)]">{joinText([c.issuer, c.date], ' · ')}</p>}
          </div>
        </li>
      ))}
    </ul>
  )
}

const WIDE_SECTIONS: SectionId[] = ['experience', 'projects', 'contact']

export default function BentoTemplate({ portfolio, preview = false }: { portfolio: Portfolio; preview?: boolean }) {
  const data = preparePortfolio(portfolio)
  const p = portfolio.content.specification.theme.mode === 'dark' ? PALETTE.dark : PALETTE.light
  const has = (id: SectionId) => data.sections.includes(id)

  const email = data.contacts.find((c) => c.key === 'email')
  const socials = data.contacts.filter((c) => c.key !== 'phone')
  const badge = availability(data.headline, data.summary)
  const intro = firstSentence(data.summary)
  const featured = data.projects.find((x) => x.featured) ?? data.projects[0]
  const latestRole = data.experience[0]
  const topCert = data.certifications[0]
  const topEdu = data.education[0]

  // ---- First-screen tiles, only those with data, in visual priority order.
  const tiles: Tile[] = []
  if (data.location) {
    tiles.push({
      key: 'location',
      width: 1,
      node: (span) => (
        <div className={`${COLOR_TILE} ${span} flex flex-col justify-between gap-6 bg-[var(--b-loc-bg)]`}>
          <MapPin className="h-7 w-7 text-[var(--b-loc-ink)]" aria-hidden="true" />
          <div>
            <p className={`${LABEL} text-[var(--b-loc-ink)]`}>Based in</p>
            <p className={`${HEADING} text-[24px] leading-tight`}>{data.location}</p>
          </div>
        </div>
      ),
    })
  }
  const hiTitle = latestRole ? latestRole.role || latestRole.company : topCert?.name
  const hiMeta = latestRole
    ? joinText([latestRole.role ? latestRole.company : null, dateRange(latestRole.startDate, latestRole.endDate)], ' · ')
    : topCert && joinText([topCert.issuer, topCert.date], ' · ')
  if (hiTitle) {
    tiles.push({
      key: 'highlight',
      width: 1,
      node: (span) => (
        <div className={`${COLOR_TILE} ${span} flex flex-col justify-between gap-6 bg-[var(--b-hi-bg)] text-[var(--b-hi-ink)]`}>
          <p className={`${LABEL} text-[var(--b-hi-muted)]`}>{latestRole ? 'Latest role' : 'Certified'}</p>
          <div>
            <p className={`${HEADING} text-[22px] leading-[1.15]`}>{hiTitle}</p>
            {hiMeta && <p className="mt-1 text-[14px] text-[var(--b-hi-muted)]">{hiMeta}</p>}
          </div>
          <div className="h-2 rounded-full bg-[var(--portfolio-accent-fill)]" aria-hidden="true" />
        </div>
      ),
    })
  }
  if (has('skills')) {
    const shown = data.skills.slice(0, 12)
    const more = data.skills.length - shown.length
    tiles.push({
      key: 'skills',
      width: 2,
      node: (span) => (
        <section id="skills" aria-labelledby="skills-title" className={`${TILE} ${span} flex scroll-mt-20 flex-col gap-4`}>
          <h2 id="skills-title" className={`${LABEL} text-[var(--b-muted)]`}>
            Skills
          </h2>
          <ul className="flex flex-wrap gap-2">
            {shown.map((s) => (
              <li key={s.name} className={CHIP}>
                {s.name}
              </li>
            ))}
            {more > 0 && (
              <li className={`${CHIP_SHAPE} text-[var(--b-muted)]`} title={data.skills.slice(12).map((s) => s.name).join(', ')}>
                +{more} more
              </li>
            )}
          </ul>
        </section>
      ),
    })
  }
  if (featured) {
    const href = featured.url ?? featured.github
    const body = (
      <>
        <span className="flex items-start justify-between gap-4">
          <span className={`${LABEL} opacity-90`}>{featured.featured ? 'Featured project' : 'Project'}</span>
          <ArrowUpRight className="h-6 w-6 shrink-0" aria-hidden="true" />
        </span>
        <span className="block">
          <span className={`${HEADING} block text-[26px] leading-tight`}>{featured.name}</span>
          {featured.description && <span className="mt-1 block text-[15px] leading-snug opacity-95">{featured.description}</span>}
        </span>
      </>
    )
    const cls = `${COLOR_TILE} flex flex-col justify-between gap-6 bg-[var(--portfolio-accent-fill)] text-[var(--portfolio-on-accent-fill)]`
    tiles.push({
      key: 'project',
      width: 2,
      node: (span) =>
        href ? (
          <ProjectAnchor project={featured} kind={featured.url ? 'url' : 'github'} className={`${cls} ${span}`}>
            {body}
          </ProjectAnchor>
        ) : (
          <TrackedLink href="#projects" event="project_click" meta={{ project: featured.name, type: 'tile' }} className={`${cls} ${span}`}>
            {body}
          </TrackedLink>
        ),
    })
  }
  // Counts taken straight from the resume; shown only when there are at least two to compare.
  const stats = [
    { label: 'Projects', n: data.projects.length },
    { label: 'Skills', n: data.skills.length },
    { label: 'Roles', n: data.experience.length },
    { label: 'Certifications', n: data.certifications.length },
  ].filter((s) => s.n > 0)
  if (stats.length >= 2) {
    tiles.push({
      key: 'stats',
      width: 2,
      node: (span) => (
        <dl className={`${TILE} ${span} flex flex-wrap items-end justify-between gap-x-6 gap-y-4`}>
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className={`${LABEL} text-[var(--b-muted)]`}>{s.label}</dt>
              <dd className={`${HEADING} text-[40px] leading-none tabular-nums`}>
                <CountUp to={s.n} />
              </dd>
            </div>
          ))}
        </dl>
      ),
    })
  }
  if (topEdu) {
    const degree = joinText([topEdu.degree, topEdu.field], ' in ')
    const meta = joinText([degree ? topEdu.institution : null, dateRange(topEdu.startDate, topEdu.endDate)], ' · ')
    tiles.push({
      key: 'education',
      width: 1,
      node: (span) => (
        <div className={`${COLOR_TILE} ${span} flex flex-col justify-between gap-6 bg-[var(--b-edu-bg)]`}>
          <p className={`${LABEL} text-[var(--b-edu-ink)]`}>Education</p>
          <div>
            <p className={`${HEADING} text-[20px] leading-[1.15]`}>{degree ?? topEdu.institution}</p>
            {meta && <p className="mt-1 text-[14px] text-[var(--b-edu-ink)]">{meta}</p>}
          </div>
        </div>
      ),
    })
  }
  if (socials.length) {
    tiles.push({
      key: 'links',
      width: 1,
      node: (span) => (
        <div className={`${TILE} ${span} flex flex-col justify-between gap-6`}>
          <p className={`${LABEL} text-[var(--b-muted)]`}>Find me</p>
          <ul className="flex flex-wrap gap-2.5">
            {socials.map((c) => (
              <li key={c.key}>
                <ContactAnchor
                  contact={c}
                  aria-label={c.key === 'email' ? `Email ${c.display}` : `${c.label} (opens in a new tab)`}
                  className="flex h-12 w-12 items-center justify-center rounded-[calc(var(--portfolio-radius,28px)*0.5)] bg-[var(--b-chip)] hover:text-[var(--portfolio-accent)]"
                >
                  <LinkIcon k={c.key} />
                </ContactAnchor>
              </li>
            ))}
          </ul>
        </div>
      ),
    })
  }

  const packed = packTiles(tiles.map((t) => t.width))
  const introSpan = tiles.length === 0 ? SPAN4[4] : `${SPAN4[2]} ${packed.introRows === 2 ? '@min-[64rem]:row-span-2' : ''}`

  // ---- Sections below the first screen; narrow tiles pair up, a lone narrow tile takes the row.
  const below = data.sections.filter((id) => id !== 'skills')
  const belowSpan: Record<string, string> = {}
  for (let i = 0; i < below.length; ) {
    const [a, b] = [below[i], below[i + 1]]
    if (!WIDE_SECTIONS.includes(a) && b && !WIDE_SECTIONS.includes(b)) {
      belowSpan[a] = belowSpan[b] = SPAN4[2]
      i += 2
    } else {
      belowSpan[a] = SPAN4[4]
      i += 1
    }
  }
  // Page order: hero, skills (a first-screen tile), then the sections below.
  const navItems = (['hero', ...(has('skills') ? ['skills'] : []), ...below] as SectionId[]).map((id) => ({ id, label: SECTION_LABELS[id] }))
  const render: Partial<Record<SectionId, React.ReactNode>> = {
    about: <p className="max-w-[70ch] text-[17px] leading-relaxed">{data.summary}</p>,
    experience: <Experience data={data} />,
    education: <Education data={data} />,
    certifications: <Certifications data={data} />,
  }

  return (
    <div
      className="min-h-screen bg-[var(--b-page)] text-[var(--b-ink)]"
      style={
        {
          '--b-page': `var(--portfolio-surface, ${p.page})`,
          '--b-tile': p.tile,
          '--b-ink': `var(--portfolio-ink, ${p.ink})`,
          '--b-muted': `var(--portfolio-muted, ${p.muted})`,
          '--b-chip': p.chip,
          '--b-hi-bg': p.hiBg,
          '--b-hi-ink': p.hiInk,
          '--b-hi-muted': p.hiMuted,
          '--b-loc-bg': p.locBg,
          '--b-loc-ink': p.locInk,
          '--b-edu-bg': p.eduBg,
          '--b-edu-ink': p.eduInk,
          '--b-gap': D(1),
          '--b-pad': D(1.5),
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-plus-jakarta), ui-sans-serif, sans-serif)',
          fontFamily: 'var(--portfolio-font-body, var(--font-plus-jakarta), ui-sans-serif, sans-serif)',
        } as React.CSSProperties
      }
    >
      {/* Without JavaScript nothing would reveal the cards, so show them. */}
      <noscript>
        <style>{'[data-reveal]{opacity:1!important;transform:none!important}'}</style>
      </noscript>
      {navItems.length > 1 && <BentoNav items={navItems} />}
      <main className="mx-auto max-w-[1280px] px-3 py-4 @min-[40rem]:px-6 @min-[64rem]:px-8 @min-[64rem]:py-8">
        <div className="grid grid-cols-1 gap-[var(--b-gap)] @min-[40rem]:grid-cols-2 @min-[64rem]:grid-cols-4 @min-[64rem]:auto-rows-[minmax(11rem,auto)]">
          <section id="hero" aria-labelledby="hero-title" className={`${SHAPE} scroll-mt-20 bg-[var(--b-tile)] ${SPAN2[2]} ${introSpan} flex flex-col justify-between gap-8 @min-[40rem]:p-[calc(var(--b-pad)*1.4)]`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div
                className="flex h-20 w-20 items-center justify-center rounded-[calc(var(--portfolio-radius,28px)*0.93)] bg-[var(--portfolio-accent-fill)] text-[30px] font-extrabold text-[var(--portfolio-on-accent-fill)]"
                role="img"
                aria-label={data.name ? `Initials of ${data.name}` : 'Initials'}
              >
                {initials(data.name)}
              </div>
              {badge && (
                <Reveal as="p" i={3} className="inline-flex items-center gap-2 rounded-full bg-[#e9f8ef] px-3.5 py-2 text-[13px] font-semibold text-[#136c3a]">
                  <span className="h-2 w-2 rounded-full bg-[#22a35a] motion-safe:animate-pulse" aria-hidden="true" />
                  {badge}
                </Reveal>
              )}
            </div>
            <div className="flex flex-col gap-3.5">
              <Reveal as="h1" id="hero-title" className={`${HEADING} text-[clamp(2.3rem,5cqi,3.4rem)] leading-[1.04] tracking-[-0.035em] [overflow-wrap:anywhere]`}>
                {data.name ?? data.headline ?? 'Portfolio'}
              </Reveal>
              {data.name && data.headline && (
                <Reveal as="p" i={1} className={`${HEADING} text-[clamp(1.25rem,2.4cqi,1.75rem)] leading-tight text-[var(--b-muted)]`}>
                  {data.headline}
                </Reveal>
              )}
              {intro && (
                <Reveal as="p" i={2} className="max-w-[48ch] text-[17px] leading-relaxed text-[var(--b-muted)]">
                  {intro}
                </Reveal>
              )}
            </div>
            {(email || has('contact')) && (
              <div className="flex flex-wrap gap-2.5">
                {email ? (
                  <ContactAnchor contact={email} className={`${BUTTON} bg-[var(--b-ink)] text-[var(--b-tile)]`}>
                    Contact me
                  </ContactAnchor>
                ) : (
                  <a href="#contact" className={`${BUTTON} bg-[var(--b-ink)] text-[var(--b-tile)]`}>
                    Contact me
                  </a>
                )}
              </div>
            )}
          </section>

          {packed.order.map((tileIndex, pos) => {
            const t = tiles[tileIndex]
            return (
              <Reveal key={t.key} i={pos + 1} className={`min-w-0 ${SPAN2[packed.span2[pos]]} ${SPAN4[packed.span4[pos]]}`}>
                {t.node('h-full')}
              </Reveal>
            )
          })}
        </div>

        {below.length > 0 && (
          <div className="mt-[calc(var(--b-gap)*3)] grid grid-cols-1 gap-[var(--b-gap)] @min-[64rem]:grid-cols-4">
            {below.map((id) =>
              id === 'projects' ? (
                <section key={id} id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-20 ${belowSpan[id]}`}>
                  <div className="px-2">
                    <SectionTitle id={id} />
                  </div>
                  <Projects data={data} />
                </section>
              ) : (
               <Reveal key={id} className={`min-w-0 ${belowSpan[id]}`}>
               {id === 'contact' ? (
                <section
                  id={id}
                  aria-labelledby={`${id}-title`}
                  // No hover lift or tilt here: the tile holds a form people type into.
                  className={`${SHAPE} h-full scroll-mt-20 bg-[var(--b-hi-bg)] text-[var(--b-hi-ink)]`}
                >
                  <SectionTitle id={id} />
                  <ul className="flex flex-wrap gap-2.5">
                    {data.contacts.map((c) => (
                      <li key={c.key} className="min-w-0">
                        <ContactAnchor
                          contact={c}
                          className="inline-flex max-w-full items-center gap-2 rounded-[calc(var(--portfolio-radius,28px)*0.5)] bg-[#ffffff1f] px-4 py-3 text-[15px] font-semibold [overflow-wrap:anywhere] hover:bg-[#ffffff33]"
                        >
                          {c.key === 'email' || c.key === 'phone' ? c.display : c.label}
                        </ContactAnchor>
                      </li>
                    ))}
                  </ul>
                  {email && <ContactForm mailto={email.href} preview={preview} />}
                </section>
               ) : (
                <section id={id} aria-labelledby={`${id}-title`} className={`${TILE} h-full scroll-mt-20`}>
                  <SectionTitle id={id} />
                  {render[id]}
                </section>
               )}
               </Reveal>
              )
            )}
          </div>
        )}

        {data.name && <footer className="mt-8 pb-2 text-center text-[13px] text-[var(--b-muted)]">© {new Date().getFullYear()} {data.name}</footer>}
      </main>
    </div>
  )
}
