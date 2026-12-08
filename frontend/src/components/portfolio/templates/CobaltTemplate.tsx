import type React from 'react'
import { ArrowRight, ArrowUpRight, Globe, Mail, MapPin, Phone } from 'lucide-react'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  NO_SCRIPT_CSS,
  PLACEHOLDER_AVATARS,
  cardText,
  dateRange,
  initials,
  joinText,
  pickSkills,
  placeholderCover,
  polishPortfolio,
  preparePortfolio,
  type ContactLink,
  type PolishedPortfolio,
  type PortfolioImage,
} from '../shared'
import { Github, Linkedin } from '../icons'
import { scriptFont } from '../fonts'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'
import { ContactForm, CountUp, GrowBar, MobileMenu, Reveal, SectionNav } from '../motion'
import { skillPercent } from './CrimsonTemplate'
import { TechBadge } from './NebulaTemplate'

// Cobalt: a sharp-edged designer portfolio. Black-and-white photo on an accent block, oversized uppercase type,
// a dark stats band, captioned work tiles, a skills grid beside an accent tile and a dark call-to-action footer.

const PALETTE = {
  light: { bg: '#f8f9fc', alt: '#eef0f5', card: '#ffffff', ink: '#0c0e13', muted: '#51545f', line: '#dfe2ea', band: '#101217', error: '#b42318' },
  dark: { bg: '#0b0c10', alt: '#12141a', card: '#171920', ink: '#f5f6fa', muted: '#a6a9b8', line: '#2a2d38', band: '#050608', error: '#ffb4b4' },
}

const NAV_SECTIONS: SectionId[] = ['projects', 'about', 'skills', 'experience', 'contact']
const NAV_LABELS: Partial<Record<SectionId, string>> = { projects: 'Portfolio', about: 'About', skills: 'Skills', experience: 'Experience', contact: 'Contact' }
type Extra = 'experience' | 'education' | 'certifications'
const EXTRA_TITLES: Record<Extra, [string, string]> = { experience: ['Work', 'Experience'], education: ['My', 'Education'], certifications: ['My', 'Certifications'] }

const D = (rem: number) => `calc(${rem}rem*var(--portfolio-density,1))`
const WRAP = 'mx-auto w-full max-w-[1180px] px-4 @min-[40rem]:px-8'
const HEADING = '[font-family:var(--tpl-heading)] text-balance uppercase'
const H1 = `${HEADING} text-[clamp(2.5rem,7.2cqi,5.25rem)] leading-[0.98] font-extrabold tracking-[-0.03em] [overflow-wrap:anywhere]`
const H2 = `${HEADING} text-[clamp(1.875rem,4.4cqi,3rem)] leading-[1.05] font-extrabold tracking-[-0.025em]`
const H3 = `${HEADING} text-[0.9375rem] leading-[1.35] font-bold`
const EYEBROW = 'text-[0.8125rem] leading-snug font-bold uppercase tracking-[0.08em]'
const BODY = 'max-w-[52ch] text-[1rem] leading-[1.7] text-pretty text-[var(--c-muted)]'
const SMALL = 'text-[0.9375rem] leading-[1.6] text-pretty text-[var(--c-muted)]'
const UI = 'text-[0.8125rem] font-bold uppercase tracking-[0.04em]'
const ACCENT = 'text-[var(--portfolio-accent)]'
const FILL = 'bg-[var(--portfolio-accent-fill)] text-[var(--portfolio-on-accent-fill)]'
// The dark bands stay dark in both modes, so the accent is lightened there to stay readable.
const ON_BAND = 'text-[color-mix(in_srgb,var(--portfolio-accent-fill)_62%,white)]'
const BTN = `inline-flex items-center gap-3 rounded-[var(--portfolio-radius,2px)] px-5 py-3 whitespace-nowrap ${UI} ${FILL} hover:opacity-90`
const NUDGE = 'motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1'

function ContactIcon({ k }: { k: ContactLink['key'] }) {
  const cls = 'h-[18px] w-[18px] shrink-0'
  if (k === 'email') return <Mail className={cls} aria-hidden="true" />
  if (k === 'phone') return <Phone className={cls} aria-hidden="true" />
  if (k === 'github') return <Github className={cls} aria-hidden="true" />
  if (k === 'linkedin') return <Linkedin className={cls} aria-hidden="true" />
  return <Globe className={cls} aria-hidden="true" />
}

function Photo({ image, className, lazy = true }: { image: PortfolioImage; className?: string; lazy?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element -- uploads are served by /api/images and placeholders are SVG
  return <img src={image.src} alt={image.alt} loading={lazy ? 'lazy' : undefined} decoding="async" className={className} />
}

/** Section heading with the second part in the accent colour. */
function Title({ id, first, second }: { id: string; first: string; second: string }) {
  return (
    <h2 id={`${id}-title`} className={H2}>
      {first} <span className={ACCENT}>{second}</span>
    </h2>
  )
}

/** A round badge whose ring of text turns slowly; it links to the contact section. */
function Badge({ ring }: { ring: string }) {
  return (
    <a href="#contact" aria-label="Get in touch" className="group relative block h-32 w-32 rounded-full border border-[var(--c-line)] bg-[var(--c-card)] shadow-[0_18px_40px_-22px_rgba(10,12,20,0.6)]">
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full motion-safe:animate-[spin_24s_linear_infinite]">
        <path id="cobalt-ring" d="M50 50m-39 0a39 39 0 1 1 78 0a39 39 0 1 1-78 0" fill="none" />
        <text fill="currentColor" fontSize="8" fontWeight="700" letterSpacing="1">
          <textPath href="#cobalt-ring" textLength="240">{ring}</textPath>
        </text>
      </svg>
      <span className={`${UI} absolute inset-0 flex items-center justify-center text-center leading-tight`}>
        Let’s
        <br />
        talk
      </span>
    </a>
  )
}

/** Whole years since the earliest start date in the experience list; 0 when no year can be read. */
function yearsOfExperience(data: PolishedPortfolio): number {
  const years = data.experience.map((e) => Number(e.startDate?.match(/(19|20)\d{2}/)?.[0])).filter((y) => y > 0)
  return years.length ? Math.max(0, new Date().getFullYear() - Math.min(...years)) : 0
}

type Row = { key: string; when: string | null; title: string; sub: string | null; body?: React.ReactNode }

function Rows({ rows }: { rows: Row[] }) {
  return (
    <ol className="mt-10 border-t border-[var(--c-line)]">
      {rows.map((r, i) => (
        <Reveal as="li" i={i} key={r.key} className="grid gap-x-8 gap-y-2 border-b border-[var(--c-line)] py-6 @min-[48rem]:grid-cols-[14rem_minmax(0,1fr)]">
          <p className={`${EYEBROW} ${ACCENT}`}>{r.when}</p>
          <div className="min-w-0">
            <h3 className={H3}>{r.title}</h3>
            {r.sub && <p className="mt-1 text-[0.875rem] text-[var(--c-muted)]">{r.sub}</p>}
            {r.body}
          </div>
        </Reveal>
      ))}
    </ol>
  )
}

export default function CobaltTemplate({ portfolio, preview = false }: { portfolio: Portfolio; preview?: boolean }) {
  const data = polishPortfolio(preparePortfolio(portfolio, ['projects', 'skills']))
  const dark = portfolio.content.specification.theme.mode === 'dark'
  const p = dark ? PALETTE.dark : PALETTE.light
  const { top, rest } = pickSkills(data.skills, 8)
  // A skills section holding only resume debris is dropped like any empty section.
  const sections = data.sections.filter((id) => id !== 'skills' || top.length > 0)
  const has = (id: SectionId) => sections.includes(id)
  const socials = data.contacts.filter((c) => c.key !== 'phone' && c.key !== 'email')
  const direct = data.contacts.filter((c) => c.key === 'phone' || c.key === 'email')
  const placeholder = { src: PLACEHOLDER_AVATARS[0], alt: 'Placeholder portrait illustration' }
  const heroImage = data.heroImage ?? placeholder
  const aboutImage = data.aboutImage ?? data.heroImage ?? { ...placeholder, src: PLACEHOLDER_AVATARS[1] }
  const rated = [...top, ...rest].flatMap((s) => {
    const percent = skillPercent(s.proficiency)
    return percent === null ? [] : [{ name: s.name, level: s.proficiency, percent }]
  }).slice(0, 5)
  // Real counts from the resume only; a stat with nothing to count is left out.
  const stats = [
    { label: 'Years of Experience', n: yearsOfExperience(data) },
    { label: 'Projects Completed', n: data.projects.length },
    { label: 'Skills', n: top.length + rest.length },
    { label: 'Certifications', n: data.certifications.length },
  ].filter((s) => s.n > 0)
  // The headline is the h1, its first half in the accent colour.
  const words = (data.headline ?? data.name ?? 'Portfolio').split(/\s+/)
  const half = Math.floor(words.length / 2)
  const ring = `${[data.name, data.headline].filter(Boolean).join(' • ') || 'Portfolio'} •`.toUpperCase().slice(0, 40)
  const navItems = [{ id: 'hero', label: 'Home' }, ...sections.filter((id) => NAV_SECTIONS.includes(id)).map((id) => ({ id, label: NAV_LABELS[id]! }))]
  const navLink = `block px-3 py-2 ${UI} whitespace-nowrap hover:text-[var(--portfolio-accent)] aria-[current=location]:text-[var(--portfolio-accent)] aria-[current=location]:shadow-[inset_0_-2px_0_var(--portfolio-accent)]`
  const Brand = (
    <a href="#hero" aria-label={data.name ? `${data.name}, back to top` : 'Back to top'} className={`${HEADING} shrink-0 text-[1.75rem] leading-none font-extrabold tracking-[-0.04em]`}>
      {initials(data.name)}
      <span className={ACCENT} aria-hidden="true">.</span>
    </a>
  )

  const extra: Record<Extra, Row[]> = {
    experience: data.experience.map((e, i) => ({
      key: String(i),
      when: dateRange(e.startDate, e.endDate),
      title: e.role || e.company,
      sub: e.role ? joinText([e.company, e.location]) : e.location,
      body: (
        <>
          {e.description && <p className={`${SMALL} mt-3 max-w-[70ch]`}>{e.description}</p>}
          {e.achievements.length > 0 && (
            <ul className="mt-3 max-w-[70ch] list-disc space-y-1 pl-5 text-[0.9375rem] leading-[1.6] marker:text-[var(--portfolio-accent)]">
              {e.achievements.map((a, j) => (
                <li key={j}>{a}</li>
              ))}
            </ul>
          )}
        </>
      ),
    })),
    education: data.education.map((e, i) => {
      const degree = joinText([e.degree, e.field], ' in ')
      return { key: String(i), when: dateRange(e.startDate, e.endDate), title: degree ?? e.institution, sub: degree ? e.institution || null : null }
    }),
    certifications: data.certifications.map((c, i) => ({
      key: String(i),
      when: c.date,
      title: c.name,
      sub: c.issuer,
      body: c.credentialUrl ? (
        <p className={`${UI} mt-3`}>
          <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className={`${ACCENT} underline underline-offset-4`}>
            View credential
          </TrackedLink>
        </p>
      ) : null,
    })),
  }

  const rowsSection = (id: Extra) => (
    <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 py-[var(--c-gap)]">
      <div className={WRAP}>
        <Reveal>
          <Title id={id} first={EXTRA_TITLES[id][0]} second={EXTRA_TITLES[id][1]} />
        </Reveal>
        <Rows rows={extra[id]} />
      </div>
    </section>
  )

  const blocks: Record<Exclude<SectionId, 'hero'>, () => React.ReactNode> = {
    projects: () => (
      <section key="projects" id="projects" aria-labelledby="projects-title" className="scroll-mt-20 py-[var(--c-gap)]">
        <div className={WRAP}>
          <Reveal>
            <Title id="projects" first="Selected" second="Work" />
          </Reveal>
          <ul className="mt-8 flex flex-wrap justify-center gap-5">
            {data.projects.map((pr, i) => (
              <Reveal as="li" i={i} key={pr.name} className="group flex w-full min-w-0 flex-col overflow-hidden rounded-[var(--portfolio-radius,2px)] bg-[var(--c-band)] text-white @min-[40rem]:w-[calc(50%-0.625rem)] @min-[64rem]:w-[calc((100%-2.5rem)/3)]">
                <div className="aspect-[5/3] overflow-hidden">
                  <Photo image={pr.image ?? { src: placeholderCover(i), alt: '' }} className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-110" />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className={H3}>{pr.name}</h3>
                  {pr.technologies.length > 0 && <p className="mt-1 text-[0.8125rem] text-white/75">{pr.technologies.slice(0, 3).join(' · ')}</p>}
                  {pr.description && <p className="mt-2 line-clamp-3 text-[0.875rem] leading-[1.6] text-pretty text-white/75">{cardText(pr.description)}</p>}
                  {(pr.url || pr.github) && (
                    <p className={`${UI} mt-auto flex flex-wrap justify-between gap-3 pt-4`}>
                      <ProjectAnchor project={pr} kind="url" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                        View project
                        <ArrowUpRight className={`h-4 w-4 ${NUDGE}`} aria-hidden="true" />
                      </ProjectAnchor>
                      <ProjectAnchor project={pr} kind="github" className="underline-offset-4 hover:underline">
                        Source code
                      </ProjectAnchor>
                    </p>
                  )}
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    ),
    skills: () => (
      <section key="skills" id="skills" aria-labelledby="skills-title" className="scroll-mt-20 py-[var(--c-gap)]">
        <div className={`${WRAP} grid gap-6 @min-[64rem]:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]`}>
          <Reveal className={`${FILL} flex min-h-48 flex-col justify-between gap-8 p-8`}>
            <ArrowUpRight className="h-12 w-12" strokeWidth={1} aria-hidden="true" />
            <h2 id="skills-title" className={H2}>
              Skills
            </h2>
          </Reveal>
          <div className="min-w-0">
            <ul className="grid border-t border-l border-[var(--c-line)] @min-[36rem]:grid-cols-2">
              {top.map((s, i) => (
                <Reveal as="li" i={i} key={s.name} className="group flex min-w-0 items-center gap-4 border-r border-b border-[var(--c-line)] p-5 hover:bg-[var(--c-card)]">
                  <TechBadge name={s.name} size="h-12 w-12 text-[15px] !rounded-full" />
                  <span className="min-w-0">
                    <span className={`${H3} block [overflow-wrap:anywhere]`}>{s.name}</span>
                    {s.category && <span className="block text-[0.8125rem] text-[var(--c-muted)]">{s.category}</span>}
                  </span>
                </Reveal>
              ))}
            </ul>
            {rest.length > 0 && (
              // Native disclosure: works with the keyboard and without JavaScript.
              <details className="group mt-5">
                <summary className={`${BTN} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                  <span className="group-open:hidden">Show all skills ({rest.length} more)</span>
                  <span className="hidden group-open:inline">Show fewer skills</span>
                </summary>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {rest.map((s) => (
                    <li key={s.name} className="border border-[var(--c-line)] bg-[var(--c-card)] px-3 py-1.5 text-[0.875rem] font-medium">
                      {s.name}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        </div>
      </section>
    ),
    about: () => (
      <section key="about" id="about" aria-labelledby="about-title" className="scroll-mt-20 py-[var(--c-gap)]">
        <div className={`${WRAP} grid items-center gap-10 @min-[48rem]:grid-cols-2 ${rated.length ? '@min-[64rem]:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,4fr)]' : ''}`}>
          <Reveal>
            <p className={`${EYEBROW} ${ACCENT} mb-3`}>About me</p>
            <h2 id="about-title" className={`${HEADING} text-[clamp(1.5rem,2.8cqi,2rem)] leading-[1.1] font-extrabold tracking-[-0.02em]`}>
              It’s not just my work, it’s my <span className={ACCENT}>passion.</span>
            </h2>
            <p className={`${BODY} mt-4`}>{data.summary}</p>
            {data.name && <p className="mt-4 text-[2rem] leading-tight [font-family:var(--font-script),cursive]">{data.name}</p>}
          </Reveal>
          <Reveal i={1} className="relative mx-auto w-full max-w-[360px]">
            <span className="absolute top-0 right-0 h-3/4 w-2/5 bg-[var(--portfolio-accent-fill)]" aria-hidden="true" />
            <Photo image={aboutImage} className="relative aspect-[4/5] w-full object-cover grayscale motion-safe:transition-[filter] motion-safe:duration-500 hover:grayscale-0" />
          </Reveal>
          {rated.length > 0 && (
            <ul className="min-w-0 space-y-5 @min-[48rem]:col-span-2 @min-[64rem]:col-span-1">
              {rated.map((s, i) => (
                <Reveal as="li" i={i} key={s.name}>
                  <p className={`${UI} flex justify-between gap-3`}>
                    <span>{s.name}</span>
                    <span className="text-[var(--c-muted)]">{s.level}</span>
                  </p>
                  <span className="mt-2 block h-1 overflow-hidden bg-[var(--c-line)]">
                    <GrowBar percent={s.percent} className="block h-full bg-[var(--portfolio-accent-fill)]" />
                  </span>
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </section>
    ),
    experience: () => rowsSection('experience'),
    education: () => rowsSection('education'),
    certifications: () => rowsSection('certifications'),
    contact: () => (
      <section key="contact" id="contact" aria-labelledby="contact-title" className="scroll-mt-20">
        {/* The band keeps its own dark surface in both modes, so its text colours are fixed. */}
        <div className="bg-[var(--c-band)] py-[var(--c-gap)] text-white">
          <div className={`${WRAP} grid gap-10 @min-[64rem]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]`}>
            <Reveal className={`${FILL} group flex flex-wrap items-center justify-between gap-6 p-8`}>
              <div className="min-w-0">
                <p className={`${EYEBROW} mb-2`}>Let’s create</p>
                <h2 id="contact-title" className={`${HEADING} text-[clamp(1.5rem,3cqi,2.25rem)] leading-[1.15] font-extrabold`}>
                  Something great together.
                </h2>
              </div>
              <a href="#contact-form" aria-label="Write a message" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-current">
                <ArrowUpRight className={`h-7 w-7 ${NUDGE}`} aria-hidden="true" />
              </a>
            </Reveal>
            {(direct.length > 0 || data.location) && (
              <Reveal i={1}>
                <h3 className={`${EYEBROW} ${ON_BAND} mb-4`}>Get in touch</h3>
                <ul className="space-y-3 text-[0.875rem]">
                  {direct.map((c) => (
                    <li key={c.key}>
                      <ContactAnchor contact={c} className="inline-flex max-w-full items-center gap-3 underline-offset-4 hover:underline [overflow-wrap:anywhere]">
                        <ContactIcon k={c.key} />
                        {c.display}
                      </ContactAnchor>
                    </li>
                  ))}
                  {data.location && (
                    <li className="flex items-center gap-3">
                      <MapPin className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                      {data.location}
                    </li>
                  )}
                </ul>
              </Reveal>
            )}
            {socials.length > 0 && (
              <Reveal i={2}>
                <h3 className={`${EYEBROW} ${ON_BAND} mb-4`}>Follow</h3>
                <ul className="space-y-3 text-[0.875rem]">
                  {socials.map((c) => (
                    <li key={c.key}>
                      <ContactAnchor contact={c} className="inline-flex items-center gap-3 underline-offset-4 hover:underline">
                        <ContactIcon k={c.key} />
                        {c.label}
                      </ContactAnchor>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </div>
        <div className={`${WRAP} py-[var(--c-gap)]`}>
          <Reveal id="contact-form" className="mx-auto max-w-[680px] scroll-mt-24 border border-[var(--c-line)] bg-[var(--c-card)] p-6 @min-[40rem]:p-8">
            <ContactForm mailto={data.contacts.find((c) => c.key === 'email')?.href} preview={preview} buttonClassName={BTN} />
          </Reveal>
        </div>
      </section>
    ),
  }

  return (
    <div
      className={`${scriptFont.variable} min-h-screen bg-[var(--c-bg)] text-[1rem] leading-[1.7] text-[var(--c-ink)] hyphens-manual [font-synthesis-weight:none]`}
      style={
        {
          '--c-bg': `var(--portfolio-surface, ${p.bg})`,
          '--c-alt': `color-mix(in srgb, var(--portfolio-ink, ${p.ink}) 5%, var(--portfolio-surface, ${p.bg}))`,
          '--c-card': `var(--portfolio-surface, ${p.card})`,
          '--c-ink': `var(--portfolio-ink, ${p.ink})`,
          '--c-muted': `var(--portfolio-muted, ${p.muted})`,
          '--c-line': p.line,
          '--c-band': p.band,
          '--c-gap': D(4),
          '--form-error': p.error,
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-inter), ui-sans-serif, sans-serif)',
          fontFamily: 'var(--portfolio-font-body, var(--font-inter), ui-sans-serif, sans-serif)',
        } as React.CSSProperties
      }
    >
      {/* Without JavaScript nothing would reveal the animated parts, so show them. */}
      <noscript>
        <style>{NO_SCRIPT_CSS}</style>
      </noscript>

      <header className="sticky top-0 z-20 border-b border-[var(--c-line)] bg-[color-mix(in_srgb,var(--c-bg)_88%,transparent)] backdrop-blur-md">
        <div className={`${WRAP} relative flex items-center gap-4 py-3`}>
          {Brand}
          {navItems.length > 1 && (
            <nav aria-label="Sections" className="mx-auto hidden @min-[56rem]:block">
              <SectionNav items={navItems} className="flex gap-2" linkClassName={navLink} />
            </nav>
          )}
          {has('contact') && (
            <a href="#contact" className={`${BTN} ml-auto shrink-0 !px-4 !py-2.5 @min-[56rem]:ml-0`}>
              Let’s talk
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          {navItems.length > 1 && (
            <MobileMenu
              items={navItems}
              className={`@min-[56rem]:hidden ${has('contact') ? '' : 'ml-auto'}`}
              buttonClassName="flex h-10 w-10 items-center justify-center border border-[var(--c-line)]"
              panelClassName="absolute inset-x-4 top-full mt-2 border border-[var(--c-line)] bg-[var(--c-card)] p-2 shadow-[0_24px_60px_-24px_rgba(10,12,20,0.5)]"
              linkClassName={`block px-3 py-3 ${UI} hover:bg-[var(--c-alt)]`}
            />
          )}
        </div>
      </header>

      <main>
        <section id="hero" aria-labelledby="hero-title" className="scroll-mt-20 overflow-hidden">
          <div className={`${WRAP} grid items-end gap-10 pt-[var(--c-gap)] @min-[56rem]:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]`}>
            <div className="min-w-0 self-center @min-[56rem]:pb-[var(--c-gap)]">
              {data.headline && data.name && (
                <Reveal as="p" className={`${EYEBROW} mb-3`}>
                  {data.name}
                </Reveal>
              )}
              <Reveal as="h1" i={1} id="hero-title" className={H1}>
                {half > 0 && <span className={ACCENT}>{words.slice(0, half).join(' ')} </span>}
                {words.slice(half).join(' ')}
              </Reveal>
              {data.bio && (
                <Reveal as="p" i={2} className={`${BODY} mt-5`}>
                  {data.bio}
                </Reveal>
              )}
              {has('projects') && (
                <Reveal i={3} className="mt-8">
                  <a href="#projects" className={`group inline-flex items-center gap-3 ${UI}`}>
                    <span className={`${FILL} flex h-12 w-12 items-center justify-center rounded-full`}>
                      <ArrowRight className="h-5 w-5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                    View my work
                  </a>
                </Reveal>
              )}
            </div>

            <Reveal i={2} className="relative mx-auto w-full max-w-[430px]">
              <span className="absolute top-0 right-0 bottom-12 w-3/4 bg-[var(--portfolio-accent-fill)]" aria-hidden="true" />
              <Photo image={heroImage} lazy={false} className="relative mt-6 mr-auto aspect-[4/5] w-[88%] object-cover object-top grayscale motion-safe:transition-[filter] motion-safe:duration-500 hover:grayscale-0" />
              {has('contact') && (
                <div className="absolute bottom-6 -left-2">
                  <Badge ring={ring} />
                </div>
              )}
              {data.location && (
                <p className="absolute right-0 bottom-2 max-w-[70%] -rotate-6 bg-[var(--c-card)] px-3 py-1 text-[1.5rem] leading-tight [font-family:var(--font-script),cursive]">{`Based in ${data.location}`}</p>
              )}
            </Reveal>
          </div>
          {stats.length > 0 && (
            <div className="bg-[var(--c-band)] text-white">
              <dl className={`${WRAP} flex flex-wrap justify-around gap-y-6 py-8`}>
                {stats.map((s) => (
                  <div key={s.label} className="flex w-1/2 flex-col-reverse items-center px-2 text-center @min-[48rem]:w-auto @min-[48rem]:flex-1 @min-[48rem]:border-l @min-[48rem]:border-white/20 @min-[48rem]:first:border-l-0">
                    <dt className={`${UI} mt-2 text-white/85`}>{s.label}</dt>
                    <dd className={`${HEADING} ${ON_BAND} text-[2.5rem] leading-none font-extrabold tabular-nums`}>
                      <CountUp to={s.n} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </section>

        {sections.map((id) => (id === 'hero' ? null : blocks[id]()))}
      </main>

      <footer className="border-t border-[var(--c-line)]">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-4 py-6 text-[0.875rem] text-[var(--c-muted)]`}>
          <span className="text-[var(--c-ink)]">{Brand}</span>
          <p>
            © {new Date().getFullYear()}
            {data.name && <> {data.name}</>}. All rights reserved.
          </p>
          <a href="#hero" className="text-[var(--c-ink)] underline-offset-4 hover:underline">
            Back to top
          </a>
        </div>
      </footer>
    </div>
  )
}
