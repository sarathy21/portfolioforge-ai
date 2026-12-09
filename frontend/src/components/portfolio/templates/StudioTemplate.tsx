import type React from 'react'
import { Bricolage_Grotesque } from 'next/font/google'
import { ArrowUpRight } from 'lucide-react'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  NO_SCRIPT_CSS,
  PLACEHOLDER_AVATARS,
  cleanTitle,
  dateRange,
  joinText,
  pickSkills,
  placeholderCover,
  polishPortfolio,
  preparePortfolio,
  type PreparedPortfolio,
} from '../shared'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'
import { ContactForm, Reveal, SectionNav } from '../motion'
import { CursorFollower } from './studio-client'

// Studio: a bold editorial portfolio. Oversized name, skills marquee, asymmetric work grid with numbered covers,
// pull-quote about, large numbered skills and a closing call to action.

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-studio', display: 'swap' })

const PALETTE = {
  light: { bg: '#FFFFFF', ink: '#0A0A0A', muted: '#4D4D4D', line: '#0A0A0A', error: '#b42318' },
  dark: { bg: '#0F0F0F', ink: '#F5F5F5', muted: '#B3B3B3', line: '#F5F5F5', error: '#ffb4b4' },
}

const TITLES: Record<SectionId, string> = {
  hero: 'Home',
  about: 'About',
  skills: 'Expertise',
  experience: 'Experience',
  projects: 'Work',
  education: 'Education',
  certifications: 'Certified',
  contact: 'Contact',
}

// Marquee: CSS only. It pauses on hover and focus, and with reduced motion it stops and wraps into a plain list.
const STUDIO_CSS = `
@keyframes studio-marquee { to { transform: translateX(-50%); } }
[data-template="studio"] .st-track { animation: studio-marquee 38s linear infinite; }
[data-template="studio"] .st-marquee:hover .st-track, [data-template="studio"] .st-marquee:focus-within .st-track { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) {
  [data-template="studio"] .st-track { animation: none; flex-wrap: wrap; width: auto; }
  [data-template="studio"] .st-dup { display: none; }
}
`

const D = (rem: number) => `calc(${rem}rem*var(--portfolio-density,1))`
const WRAP = 'mx-auto w-full max-w-[1440px] px-5 @min-[48rem]:px-10'
const HEAD = '[font-family:var(--tpl-heading)]'
// One scale: fluid display sizes for h1/h2, 17px reading text, 16px secondary, 14px labels.
const H2 = `${HEAD} text-[clamp(2.5rem,8cqi,6rem)] leading-[0.95] font-extrabold tracking-[-0.04em] text-balance`
const H3 = `${HEAD} text-[clamp(1.5rem,3cqi,2.25rem)] leading-[1.1] font-bold tracking-[-0.02em] text-balance`
const BODY = 'max-w-[62ch] text-[1.0625rem] leading-[1.7] text-pretty'
const SECOND = 'text-[1rem] leading-[1.6] text-[var(--s-muted)]'
const LABEL = 'text-[0.875rem] leading-[1.4] font-semibold uppercase tracking-[0.14em]'
const NUM = 'tabular-nums'
const RADIUS = 'rounded-[var(--portfolio-radius,0px)]'
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--portfolio-accent)]'
const LINK = `inline-flex items-center gap-1 font-semibold underline decoration-2 underline-offset-4 hover:decoration-[var(--portfolio-accent)] ${FOCUS}`
const pad = (i: number) => String(i + 1).padStart(2, '0')

function Section({ id, title, children }: { id: Exclude<SectionId, 'hero'>; title?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-4 border-t-2 border-[var(--s-line)]" style={{ paddingBlock: D(6) }}>
      <div className={WRAP}>
        <h2 id={`${id}-title`} className={`${H2} mb-12`}>
          {title ?? TITLES[id]}
        </h2>
        <Reveal>{children}</Reveal>
      </div>
    </section>
  )
}

function Marquee({ names }: { names: string[] }) {
  // The list is written twice so the loop is seamless; the copy is hidden from assistive technology and from reduced motion.
  // Short lists are repeated to at least 8 entries so one copy always spans a wide screen.
  const base = Array.from({ length: Math.max(names.length, 8) }, (_, i) => names[i % names.length])
  const items = (copy: boolean) =>
    base.map((n, i) => (
      <li
        key={`${copy ? 'd' : 'a'}${i}`}
        aria-hidden={copy || undefined}
        className={`${copy ? 'st-dup ' : ''}${HEAD} flex shrink-0 items-center gap-8 text-[clamp(1.5rem,3.4cqi,2.5rem)] leading-none font-bold tracking-[-0.02em] whitespace-nowrap`}
      >
        {n}
        <span aria-hidden="true" className="opacity-70">
          ✦
        </span>
      </li>
    ))
  return (
    <div className="st-marquee overflow-hidden border-y-2 border-[var(--s-line)] bg-[var(--portfolio-accent-fill)] py-5 text-[var(--portfolio-on-accent-fill)]">
      <ul aria-label="Skills" className="st-track flex w-max gap-8">
        {items(false)}
        {items(true)}
      </ul>
    </div>
  )
}

function Work({ data }: { data: PreparedPortfolio }) {
  const projects = data.projects
  return (
    <>
      <ul className="grid gap-x-8 gap-y-16 @min-[48rem]:grid-cols-12">
        {projects.map((p, i) => {
          const wide = i % 4 === 0 || i % 4 === 3
          return (
            <li key={p.name} className={`group min-w-0 ${wide ? '@min-[48rem]:col-span-7' : '@min-[48rem]:col-span-5'} ${i % 2 === 1 ? '@min-[48rem]:mt-24' : ''}`}>
              <div className={`${RADIUS} relative overflow-hidden border-2 border-[var(--s-line)] bg-[var(--s-ink)]/5`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.image?.src ?? placeholderCover(i)}
                  alt={p.image?.alt ?? ''}
                  loading="lazy"
                  width={1200}
                  height={900}
                  className="aspect-[4/3] w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                />
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-end bg-[linear-gradient(to_top,var(--portfolio-accent-fill),transparent_65%)] p-5 opacity-0 motion-safe:transition-opacity motion-safe:duration-300 group-hover:opacity-100">
                  <span className={`${HEAD} text-[1.5rem] leading-[1.1] font-bold text-[var(--portfolio-on-accent-fill)] [overflow-wrap:anywhere]`}>{p.name}</span>
                </span>
              </div>
              <div className="mt-5 flex items-baseline gap-4">
                <span className={`${LABEL} ${NUM} text-[var(--portfolio-accent)]`}>{pad(i)}</span>
                <h3 className={`${H3} min-w-0 [overflow-wrap:anywhere]`}>{p.name}</h3>
              </div>
              {p.description && <p className={`${BODY} mt-3 text-[var(--s-muted)]`}>{p.description}</p>}
              {p.technologies.length > 0 && <p className={`${SECOND} mt-3`}>{p.technologies.join(' / ')}</p>}
              {(p.url || p.github) && (
                <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[1rem]">
                  <ProjectAnchor project={p} kind="url" className={LINK}>
                    Live <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </ProjectAnchor>
                  <ProjectAnchor project={p} kind="github" className={LINK}>
                    Code <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </ProjectAnchor>
                </p>
              )}
            </li>
          )
        })}
      </ul>
      {projects.length > 1 && (
        <div className="mt-24">
          <h3 className={`${LABEL} mb-4 text-[var(--s-muted)]`}>Index</h3>
          <ol className="border-t-2 border-[var(--s-line)]">
            {projects.map((p, i) => (
              <li key={p.name} className="grid grid-cols-[3ch_1fr] items-baseline gap-x-4 border-b-2 border-[var(--s-line)] px-2 py-4 motion-safe:transition-colors hover:bg-[var(--portfolio-accent-fill)] hover:text-[var(--portfolio-on-accent-fill)] @min-[48rem]:grid-cols-[4ch_1fr_auto] @min-[48rem]:gap-x-8">
                <span className={`${LABEL} ${NUM}`}>{pad(i)}</span>
                <span className={`${HEAD} text-[clamp(1.125rem,2.2cqi,1.5rem)] leading-[1.3] font-semibold [overflow-wrap:anywhere]`}>{p.name}</span>
                {p.technologies.length > 0 && <span className="col-start-2 text-[1rem] leading-[1.5] opacity-80 @min-[48rem]:col-start-3">{p.technologies.slice(0, 3).join(' / ')}</span>}
              </li>
            ))}
          </ol>
        </div>
      )}
    </>
  )
}

function Rows({ rows }: { rows: Array<{ key: string; side: string | null; title: string; sub: string | null; body?: React.ReactNode }> }) {
  return (
    <ol className="border-t-2 border-[var(--s-line)]">
      {rows.map((r) => (
        <li key={r.key} className="grid gap-2 border-b-2 border-[var(--s-line)] py-8 @min-[48rem]:grid-cols-12 @min-[48rem]:gap-x-8">
          <p className={`${SECOND} ${NUM} @min-[48rem]:col-span-3`}>{r.side ?? ''}</p>
          <div className="min-w-0 @min-[48rem]:col-span-9">
            <h3 className={H3}>{r.title}</h3>
            {r.sub && <p className="mt-1 text-[1.0625rem] leading-[1.5] font-medium">{r.sub}</p>}
            {r.body}
          </div>
        </li>
      ))}
    </ol>
  )
}

export default function StudioTemplate({ portfolio, preview = false }: { portfolio: Portfolio; preview?: boolean }) {
  const data = polishPortfolio(preparePortfolio(portfolio, ['projects']))
  const p = portfolio.content.specification.theme.mode === 'dark' ? PALETTE.dark : PALETTE.light
  const name = cleanTitle(data.name) || null
  const title = name ?? data.headline ?? 'Portfolio'
  const email = data.contacts.find((c) => c.key === 'email')
  const { top, rest } = pickSkills(data.skills, 12)
  const sections = data.sections.filter((id) => id !== 'skills' || top.length > 0) as Array<Exclude<SectionId, 'hero'>>
  const has = (id: Exclude<SectionId, 'hero'>) => sections.includes(id)
  const navItems = [{ id: 'hero', label: 'Home' }, ...sections.map((id) => ({ id, label: TITLES[id] }))]
  const words = title.split(/\s+/)
  const longest = Math.max(...words.map((w) => w.length), 1)
  // Sized by the longest word so a long name shrinks instead of overflowing or breaking mid-word.
  const h1Size = `max(2.25rem, min(10.5rem, calc(86cqi / ${(longest * 0.56).toFixed(2)})))`
  const photo = data.heroImage ?? { src: PLACEHOLDER_AVATARS[1], alt: 'Placeholder portrait illustration' }
  const statement = data.bio

  const render: Record<Exclude<SectionId, 'hero' | 'contact' | 'projects'>, React.ReactNode> = {
    about: (
      <div className="grid gap-10 @min-[64rem]:grid-cols-12 @min-[64rem]:gap-x-10">
        {data.headline && (
          <blockquote className={`${HEAD} text-[clamp(1.75rem,4cqi,3.25rem)] leading-[1.15] font-medium tracking-[-0.02em] text-balance @min-[64rem]:col-span-6`}>
            <span aria-hidden="true" className="mr-1 text-[var(--portfolio-accent)]">
              “
            </span>
            {data.headline}
            <span aria-hidden="true" className="ml-1 text-[var(--portfolio-accent)]">
              ”
            </span>
          </blockquote>
        )}
        <div className={`${data.headline ? '@min-[64rem]:col-span-6' : '@min-[64rem]:col-span-8'} space-y-6`}>
          {data.aboutImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.aboutImage.src} alt={data.aboutImage.alt} loading="lazy" width={900} height={1100} className={`${RADIUS} aspect-[4/5] w-full max-w-[22rem] border-2 border-[var(--s-line)] object-cover`} />
          )}
          <p className={BODY}>{data.summary}</p>
        </div>
      </div>
    ),
    skills: (
      <>
        <ol className="grid border-t-2 border-[var(--s-line)] @min-[48rem]:grid-cols-2 @min-[48rem]:gap-x-10">
          {top.map((s, i) => (
            <li key={s.name} className="grid grid-cols-[3.5ch_1fr] items-baseline gap-x-4 border-b-2 border-[var(--s-line)] py-5">
              <span className={`${LABEL} ${NUM} text-[var(--portfolio-accent)]`}>{pad(i)}</span>
              <span className={`${HEAD} text-[clamp(1.5rem,3.4cqi,2.5rem)] leading-[1.1] font-bold tracking-[-0.02em] [overflow-wrap:anywhere]`}>{s.name}</span>
            </li>
          ))}
        </ol>
        {rest.length > 0 && (
          <details className="mt-6">
            <summary className={`${LINK} cursor-pointer`}>+ {rest.length} more</summary>
            <p className={`${BODY} mt-4 text-[var(--s-muted)]`}>{rest.map((s) => s.name).join(' / ')}</p>
          </details>
        )}
      </>
    ),
    experience: (
      <Rows
        rows={data.experience.map((e, i) => ({
          key: String(i),
          side: dateRange(e.startDate, e.endDate),
          title: e.role || e.company,
          sub: e.role ? joinText([e.company, e.location]) : e.location,
          body: (
            <>
              {e.description && <p className={`${BODY} mt-3 text-[var(--s-muted)]`}>{e.description}</p>}
              {e.achievements.length > 0 && (
                <ul className={`${BODY} mt-3 list-[square] space-y-2 pl-5 marker:text-[var(--portfolio-accent)]`}>
                  {e.achievements.map((a, j) => (
                    <li key={j}>{a}</li>
                  ))}
                </ul>
              )}
            </>
          ),
        }))}
      />
    ),
    education: (
      <Rows
        rows={data.education.map((e, i) => {
          const degree = joinText([e.degree, e.field], ' in ')
          return { key: String(i), side: dateRange(e.startDate, e.endDate), title: degree ?? e.institution, sub: degree ? e.institution || null : null }
        })}
      />
    ),
    certifications: (
      <Rows
        rows={data.certifications.map((c, i) => ({
          key: String(i),
          side: c.date,
          title: c.name,
          sub: c.issuer,
          body: c.credentialUrl ? (
            <p className="mt-3 text-[1rem]">
              <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className={LINK}>
                View credential <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </TrackedLink>
            </p>
          ) : null,
        }))}
      />
    ),
  }

  return (
    <div
      className={`${display.variable} min-h-screen bg-[var(--s-bg)] text-[1.0625rem] leading-[1.7] text-[var(--s-ink)] hyphens-manual [font-family:var(--s-body)]`}
      style={
        {
          '--s-bg': `var(--portfolio-surface, ${p.bg})`,
          '--s-ink': `var(--portfolio-ink, ${p.ink})`,
          '--s-muted': `var(--portfolio-muted, ${p.muted})`,
          '--s-line': p.line,
          '--form-error': p.error,
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-studio), ui-sans-serif, sans-serif)',
          '--s-body': 'var(--portfolio-font-body, var(--font-geist-sans), ui-sans-serif, sans-serif)',
        } as React.CSSProperties
      }
    >
      <noscript>
        <style>{NO_SCRIPT_CSS}</style>
      </noscript>
      <style>{STUDIO_CSS}</style>
      <CursorFollower />

      <header className="border-b-2 border-[var(--s-line)]">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-4`}>
          <a href="#hero" className={`${HEAD} text-[1.125rem] leading-none font-extrabold tracking-[-0.02em] ${FOCUS}`}>
            {name ?? 'Portfolio'}
          </a>
          {navItems.length > 1 && (
            <nav aria-label="Sections">
              <SectionNav
                items={navItems}
                className="flex flex-wrap gap-x-6 gap-y-1"
                linkClassName={`block py-1 text-[0.9375rem] leading-[1.4] font-semibold hover:underline hover:decoration-2 hover:underline-offset-4 aria-[current=location]:underline aria-[current=location]:decoration-[var(--portfolio-accent)] aria-[current=location]:decoration-2 aria-[current=location]:underline-offset-4 ${FOCUS}`}
              />
            </nav>
          )}
        </div>
      </header>

      <main>
        <section id="hero" aria-labelledby="hero-title" className="scroll-mt-4" style={{ paddingBlock: `${D(4)} ${D(5)}` }}>
          <div className={WRAP}>
            <Reveal as="h1" id="hero-title" className={`${HEAD} tracking-[-0.05em] leading-[0.9] text-balance [overflow-wrap:normal]`}>
              {words.map((w, i) => (
                <span key={i} style={{ fontSize: h1Size }} className={`${i === 0 ? 'font-extrabold' : 'font-light italic'} mr-[0.18em] inline-block`}>
                  {w}
                </span>
              ))}
            </Reveal>
            <div className="mt-12 grid items-start gap-10 @min-[64rem]:grid-cols-12 @min-[64rem]:gap-x-10">
              <div className="@min-[64rem]:col-span-7">
                {data.name && data.headline && <p className={`${LABEL} text-[var(--portfolio-accent)]`}>{data.headline}</p>}
                {statement && (
                  <p className={`${HEAD} mt-5 max-w-[34ch] text-[clamp(1.375rem,2.6cqi,2rem)] leading-[1.3] font-medium tracking-[-0.01em] text-pretty`}>{statement}</p>
                )}
                {data.location && <p className={`${SECOND} mt-5`}>Based in {data.location}</p>}
                {has('contact') && (
                  <a href="#contact" className={`${RADIUS} mt-8 inline-flex items-center gap-2 bg-[var(--portfolio-accent-fill)] px-6 py-3 text-[1rem] font-semibold text-[var(--portfolio-on-accent-fill)] hover:opacity-90 ${FOCUS}`}>
                    Let&apos;s work together <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                  </a>
                )}
              </div>
              <div className="relative @min-[64rem]:col-span-4 @min-[64rem]:col-start-9">
                <span aria-hidden="true" className="absolute -right-3 -bottom-3 h-full w-full rounded-t-full bg-[var(--portfolio-accent-fill)]" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.src} alt={photo.alt} width={800} height={1000} className="relative aspect-[4/5] w-full max-w-[22rem] rounded-t-full border-2 border-[var(--s-line)] bg-[var(--s-bg)] object-cover @min-[64rem]:max-w-none" />
              </div>
            </div>
          </div>
        </section>

        {top.length > 0 && <Marquee names={top.map((s) => s.name)} />}

        {sections.map((id) =>
          id === 'contact' ? (
            <section key={id} id="contact" aria-labelledby="contact-title" className="scroll-mt-4 bg-[var(--portfolio-accent-fill)] text-[var(--portfolio-on-accent-fill)]" style={{ paddingBlock: D(7) }}>
              <div className={`${WRAP} grid gap-12 @min-[64rem]:grid-cols-12 @min-[64rem]:gap-x-10`}>
                <div className="@min-[64rem]:col-span-7">
                  <h2 id="contact-title" className={`${H2} text-[clamp(2.75rem,9cqi,7rem)]`}>
                    Let&apos;s work together.
                  </h2>
                  {email && (
                    <ContactAnchor contact={email} className={`${HEAD} mt-8 block text-[clamp(1.25rem,3.2cqi,2.5rem)] leading-[1.2] font-bold underline decoration-2 underline-offset-8 [overflow-wrap:anywhere] ${FOCUS}`}>
                      {email.display}
                    </ContactAnchor>
                  )}
                  <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[1.0625rem]">
                    {data.contacts
                      .filter((c) => c !== email)
                      .map((c) => (
                        <li key={c.key} className="min-w-0">
                          <ContactAnchor contact={c} className={`${LINK} [overflow-wrap:anywhere]`}>
                            {c.key === 'phone' ? c.display : c.label}
                          </ContactAnchor>
                        </li>
                      ))}
                  </ul>
                </div>
                <div className={`${RADIUS} min-w-0 border-2 border-current p-6 @min-[64rem]:col-span-5 @min-[64rem]:p-8`}>
                  <ContactForm
                    mailto={email?.href}
                    preview={preview}
                    buttonClassName={`${RADIUS} bg-[var(--portfolio-on-accent-fill)] px-6 py-3 text-[1rem] font-semibold text-[var(--portfolio-accent-fill)] hover:opacity-90 ${FOCUS}`}
                  />
                </div>
              </div>
            </section>
          ) : id === 'projects' ? (
            <Section key={id} id={id}>
              <Work data={data} />
            </Section>
          ) : (
            <Section key={id} id={id}>
              {render[id]}
            </Section>
          )
        )}
      </main>

      <footer className="border-t-2 border-[var(--s-line)]">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-4 py-6 text-[0.9375rem] font-semibold`}>
          <p>
            © {new Date().getFullYear()}
            {name && <> {name}</>}
          </p>
          <a href="#hero" className={`hover:underline hover:underline-offset-4 ${FOCUS}`}>
            Back to top
          </a>
        </div>
      </footer>
    </div>
  )
}
