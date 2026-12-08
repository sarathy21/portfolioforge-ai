import type React from 'react'
import { ArrowUpRight, Award, CalendarDays, Code2, Globe, Layers, Mail, Phone } from 'lucide-react'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  NO_SCRIPT_CSS,
  cardText,
  PLACEHOLDER_AVATARS,
  dateRange,
  initials,
  joinText,
  pickSkills,
  placeholderDarkCover,
  polishPortfolio,
  preparePortfolio,
  techBadge,
  type ContactLink,
  type PreparedPortfolio,
} from '../shared'
import { Github, Linkedin } from '../icons'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'
import { ContactForm, CountUp, Float, GrowBar, MobileMenu, Reveal, SectionNav } from '../motion'
import { skillPercent } from './CrimsonTemplate'

// Nebula: a dark developer portfolio. Photo on a glowing accent circle, a code card printing the owner's
// own data, skill bars, numbered project cards. Every colour derives from the theme accent.

const PALETTE = {
  dark: { bg: '#070714', alt: '#0b0b1d', card: '#11112a', ink: '#f4f4fb', muted: '#a7a9c4', line: '#262650', error: '#ffb4b4' },
  light: { bg: '#ffffff', alt: '#f5f5fb', card: '#ffffff', ink: '#14142b', muted: '#55577a', line: '#dfe0ee', error: '#b42318' },
}

const EYEBROW: Partial<Record<SectionId, string>> = { skills: 'My skills', projects: 'Featured projects', experience: 'Career', education: 'Studies', certifications: 'Credentials' }
const TITLES: Record<Exclude<SectionId, 'hero' | 'contact'>, string> = {
  about: 'A little about me',
  skills: 'Skills & tools',
  projects: 'Some of my recent work',
  experience: 'Experience',
  education: 'Education',
  certifications: 'Certifications',
}
const NAV_SECTIONS: SectionId[] = ['about', 'skills', 'projects', 'contact']
const NAV_LABELS: Partial<Record<SectionId, string>> = { about: 'About', skills: 'Skills', projects: 'Projects', contact: 'Contact' }

const D = (rem: number) => `calc(${rem}rem*var(--portfolio-density,1))`
const WRAP = 'mx-auto w-full max-w-[1200px] px-4 @min-[40rem]:px-8'
// Type scale. Sizes use container units (cqi) rather than vw so the editor and gallery previews scale too.
const HEADING = '[font-family:var(--tpl-heading)] font-bold text-balance'
const H1 = `${HEADING} text-[clamp(2.25rem,5cqi,3.5rem)] leading-[1.1] tracking-[-0.02em]`
const H2 = `${HEADING} text-[clamp(1.75rem,3.5cqi,2.25rem)] leading-[1.2] tracking-[-0.02em]`
const H3 = '[font-family:var(--tpl-heading)] text-[1.125rem] leading-[1.3] font-semibold text-balance'
const EYEBROW_CLASS = 'text-[0.75rem] leading-none font-semibold uppercase tracking-[0.12em] text-[var(--n-accent)]'
const BODY = 'max-w-[62ch] text-[1rem] leading-[1.7] text-pretty text-[var(--c-muted)]'
const SMALL = 'text-[0.9375rem] leading-[1.6] text-pretty text-[var(--c-muted)]'
const UI = 'text-[0.875rem]'
const RADIUS = 'rounded-[var(--portfolio-radius,14px)]'
const CARD = `${RADIUS} min-w-0 border border-[var(--c-line)] bg-[var(--c-card)]`
const LIFT = 'motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-200 motion-safe:hover:-translate-y-1 hover:border-[var(--n-accent)] hover:shadow-[0_20px_50px_-28px_var(--portfolio-accent-fill)]'
const BTN = `${RADIUS} inline-flex items-center gap-2 px-5 py-3 ${UI} font-semibold whitespace-nowrap`
const BTN_FILL = `${BTN} [background:var(--n-grad)] text-[var(--portfolio-on-accent-fill)] hover:opacity-90`
const BTN_LINE = `${BTN} border border-[var(--c-muted)] hover:border-[var(--n-accent)] hover:text-[var(--n-accent)]`
const PILL = `${EYEBROW_CLASS} inline-block rounded-md bg-[color-mix(in_srgb,var(--portfolio-accent-fill)_16%,transparent)] px-2.5 py-1.5`
// Up to three cards a row; a short last row (or a single card) is centred instead of hugging the left edge.
const GRID = 'flex flex-wrap justify-center gap-6'
const CELL = 'w-full @min-[40rem]:w-[calc(50%-0.75rem)] @min-[64rem]:w-[calc((100%-3rem)/3)]'
const CHIP = 'inline-flex items-center gap-2 rounded-lg border border-[var(--c-line)] bg-[var(--c-card)] py-1.5 pr-3 pl-1.5 text-[0.875rem] font-medium'

function ContactIcon({ k }: { k: ContactLink['key'] }) {
  const cls = 'h-5 w-5'
  if (k === 'email') return <Mail className={cls} aria-hidden="true" />
  if (k === 'phone') return <Phone className={cls} aria-hidden="true" />
  if (k === 'github') return <Github className={cls} aria-hidden="true" />
  if (k === 'linkedin') return <Linkedin className={cls} aria-hidden="true" />
  return <Globe className={cls} aria-hidden="true" />
}

/** Rounded square with the technology's initials. Decorative: the name is always written next to it or in sr-only text. */
export function TechBadge({ name, size = 'h-7 w-7 text-[11px]' }: { name: string; size?: string }) {
  const { label, hue } = techBadge(name)
  return (
    <span aria-hidden="true" className={`${size} inline-flex shrink-0 items-center justify-center rounded-md font-bold`} style={{ background: `hsl(${hue} 60% 24%)`, color: `hsl(${hue} 95% 84%)` }}>
      {label}
    </span>
  )
}

function Section({ id, alt, children }: { id: Exclude<SectionId, 'hero' | 'contact'>; alt?: boolean; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-16 py-[var(--c-gap)] ${alt ? 'bg-[var(--c-alt)]' : ''}`}>
      <div className={WRAP}>
        {/* About carries its own left-aligned heading beside the stats. */}
        {id !== 'about' && (
          <Reveal className="mb-10 text-center">
            {EYEBROW[id] && <p className={`${EYEBROW_CLASS} mb-3`}>{EYEBROW[id]}</p>}
            <h2 id={`${id}-title`} className={H2}>
              {TITLES[id]}
            </h2>
          </Reveal>
        )}
        {children}
      </div>
    </section>
  )
}

/** Whole years since the earliest start date in the experience list; 0 when no year can be read. */
function yearsOfExperience(data: PreparedPortfolio): number {
  const years = data.experience.map((e) => Number(e.startDate?.match(/(19|20)\d{2}/)?.[0])).filter((y) => y > 0)
  return years.length ? Math.max(0, new Date().getFullYear() - Math.min(...years)) : 0
}

function About({ data, skillCount, more }: { data: PreparedPortfolio; skillCount: number; more: SectionId | undefined }) {
  // Real counts from the resume only. Clients and satisfaction cannot be derived, so they are never shown.
  const stats = [
    { label: 'Years experience', n: yearsOfExperience(data), Icon: CalendarDays },
    { label: 'Projects', n: data.projects.length, Icon: Code2 },
    { label: 'Skills', n: skillCount, Icon: Layers },
    { label: 'Certifications', n: data.certifications.length, Icon: Award },
  ].filter((s) => s.n > 0)
  return (
    <div className={`grid items-center gap-10 ${stats.length ? '@min-[64rem]:grid-cols-2' : ''}`}>
      <Reveal>
        <p className={PILL}>About me</p>
        <h2 id="about-title" className={`${H2} mt-4`}>
          {TITLES.about}
        </h2>
        <p className={`${BODY} mt-4`}>{data.summary}</p>
        {more && (
          <a href={`#${more}`} className={`${BTN_LINE} mt-6`}>
            Learn more about me
          </a>
        )}
      </Reveal>
      {stats.length > 0 && (
        <dl className="grid grid-cols-2 gap-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} i={i} className={`${CARD} flex flex-col items-start gap-3 p-4 @min-[40rem]:flex-row @min-[40rem]:items-center @min-[40rem]:gap-4 @min-[40rem]:p-5`}>
              <span className={`${RADIUS} flex h-11 w-11 shrink-0 items-center justify-center [background:var(--n-grad)] text-[var(--portfolio-on-accent-fill)]`} aria-hidden="true">
                <s.Icon className="h-5 w-5" />
              </span>
              <div className="flex min-w-0 flex-col-reverse">
                <dt className={`${UI} text-[var(--c-muted)]`}>{s.label}</dt>
                <dd className={`${HEADING} text-[1.75rem] leading-none tracking-[-0.02em] tabular-nums`}>
                  <CountUp to={s.n} />
                </dd>
              </div>
            </Reveal>
          ))}
        </dl>
      )}
    </div>
  )
}

type Skill = PreparedPortfolio['skills'][number]

function SkillChips({ skills, className = '' }: { skills: Skill[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap justify-center gap-2.5 ${className}`}>
      {skills.map((s) => (
        <li key={s.name} className={CHIP}>
          <TechBadge name={s.name} />
          {s.name}
        </li>
      ))}
    </ul>
  )
}

function Skills({ top, rest }: { top: Skill[]; rest: Skill[] }) {
  const rated = top.filter((s) => skillPercent(s.proficiency) !== null)
  const plain = top.filter((s) => !rated.includes(s))
  return (
    <>
      {rated.length > 0 && (
        <ul className="grid gap-x-10 gap-y-6 @min-[40rem]:grid-cols-2 @min-[64rem]:grid-cols-3">
          {rated.map((s, i) => (
            <Reveal as="li" i={i} key={s.name} className="flex min-w-0 items-center gap-3">
              <TechBadge name={s.name} />
              <div className="min-w-0 flex-1">
                <p className={`${UI} mb-1.5 flex justify-between gap-3 font-semibold`}>
                  <span className="truncate">{s.name}</span>
                  <span className="shrink-0 font-normal text-[var(--c-muted)]">{s.proficiency}</span>
                </p>
                <span className="block h-1.5 overflow-hidden rounded-full bg-[var(--c-line)]">
                  <GrowBar percent={skillPercent(s.proficiency)!} className="block h-full rounded-full [background:var(--n-grad)]" />
                </span>
              </div>
            </Reveal>
          ))}
        </ul>
      )}
      {plain.length > 0 && (
        <Reveal className={rated.length ? 'mt-8' : ''}>
          <SkillChips skills={plain} />
        </Reveal>
      )}
      {rest.length > 0 && (
        // Native disclosure: works with the keyboard and without JavaScript.
        <details className="group mt-8 text-center">
          <summary className={`${BTN_LINE} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
            <span className="group-open:hidden">Show all skills ({rest.length} more)</span>
            <span className="hidden group-open:inline">Show fewer skills</span>
          </summary>
          <SkillChips skills={rest} className="mt-6" />
        </details>
      )}
    </>
  )
}

function Timeline({ rows }: { rows: Array<{ key: string; when: string | null; title: string; sub: string | null; body?: React.ReactNode }> }) {
  return (
    <ol className={GRID}>
      {rows.map((r, i) => (
        <Reveal as="li" i={i} key={r.key} className={`${CARD} ${LIFT} ${CELL} p-6`}>
          {r.when && <p className={`${PILL} mb-3`}>{r.when}</p>}
          <h3 className={H3}>{r.title}</h3>
          {r.sub && <p className={`${UI} mt-1 text-[var(--c-muted)]`}>{r.sub}</p>}
          {r.body}
        </Reveal>
      ))}
    </ol>
  )
}

function Work({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className={GRID}>
      {data.projects.map((p, i) => {
        const image = p.image ?? { src: placeholderDarkCover(i), alt: '' }
        return (
          <Reveal as="li" i={i} key={p.name} className={`${CARD} ${LIFT} ${CELL} group relative flex flex-col overflow-hidden`}>
            <div className="aspect-[16/10] overflow-hidden bg-[var(--c-alt)]">
              {/* eslint-disable-next-line @next/next/no-img-element -- uploads are served by /api/images and placeholders are SVG */}
              <img src={image.src} alt={image.alt} loading="lazy" decoding="async" className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
            </div>
            <span aria-hidden="true" className="absolute top-3 left-3 rounded-md bg-[#070714cc] px-2 py-0.5 text-[12px] font-semibold tabular-nums text-white">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="flex flex-1 flex-col p-5">
              <h3 className={`${H3} line-clamp-2`}>{p.name}</h3>
              {p.description && <p className={`${SMALL} mt-2 line-clamp-3`}>{cardText(p.description)}</p>}
              {(p.url || p.github) && (
                <p className="mt-auto flex flex-wrap justify-end gap-x-5 gap-y-2 pt-4 text-[0.875rem] font-semibold text-[var(--n-accent)]">
                  <ProjectAnchor project={p} kind="github" className="underline-offset-4 hover:underline">
                    Source code
                  </ProjectAnchor>
                  <ProjectAnchor project={p} kind="url" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                    View project
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </ProjectAnchor>
                </p>
              )}
            </div>
          </Reveal>
        )
      })}
    </ul>
  )
}

const CODE = { key: '#7dd3fc', str: '#fbbf77', kw: '#c4b5fd', dim: '#8f91b5' }
const Str = ({ children }: { children: string }) => <span style={{ color: CODE.str }}>&quot;{children}&quot;</span>

/** The owner's own data printed as a JavaScript object. Decorative, so hidden from assistive technology. */
function CodeCard({ name, skills, passion }: { name: string; skills: string[]; passion: string | null }) {
  return (
    <div aria-hidden="true" className={`${RADIUS} absolute right-0 -bottom-8 hidden w-[270px] border border-[#2c2c58] bg-[#0d0d20f2] text-[12px] leading-relaxed text-[#e6e6f5] shadow-[0_24px_60px_-24px_#000] @min-[64rem]:block`}>
      <p className="flex items-center justify-between border-b border-[#2c2c58] px-3 py-2" style={{ color: CODE.dim }}>
        <span>&lt;/&gt; Code</span>
        <span className="h-2 w-2 rounded-full bg-[#34d399]" />
      </p>
      <pre className="overflow-hidden px-3 py-3 font-mono whitespace-pre-wrap [overflow-wrap:anywhere]">
        <span style={{ color: CODE.kw }}>const</span> developer = {'{\n'}
        {'  '}
        <span style={{ color: CODE.key }}>name</span>: <Str>{name}</Str>,{'\n'}
        {skills.length > 0 && (
          <>
            {'  '}
            <span style={{ color: CODE.key }}>skills</span>: [
            {skills.map((s, i) => (
              <span key={s}>
                {i > 0 && ', '}
                <Str>{s}</Str>
              </span>
            ))}
            ],{'\n'}
          </>
        )}
        {passion && (
          <>
            {'  '}
            <span style={{ color: CODE.key }}>passion</span>: <Str>{passion}</Str>,{'\n'}
          </>
        )}
        {'};'}
      </pre>
    </div>
  )
}

export default function NebulaTemplate({ portfolio, preview = false }: { portfolio: Portfolio; preview?: boolean }) {
  const data = polishPortfolio(preparePortfolio(portfolio))
  const dark = portfolio.content.specification.theme.mode === 'dark'
  const p = dark ? PALETTE.dark : PALETTE.light
  const { top, rest } = pickSkills(data.skills)
  // A skills section holding only debris ("SOFT SKILLS", "DECLARATION") is dropped like any empty section.
  const sections = data.sections.filter((id) => id !== 'skills' || top.length > 0)
  const has = (id: SectionId) => sections.includes(id)
  const socials = data.contacts.filter((c) => c.key !== 'phone' && c.key !== 'email')
  const direct = data.contacts.filter((c) => c.key === 'phone' || c.key === 'email')
  const heroImage = data.heroImage ?? { src: PLACEHOLDER_AVATARS[0], alt: 'Placeholder portrait illustration' }
  const role = data.experience[0]?.role || null
  const bio = data.bio
  const navItems = [{ id: 'hero', label: 'Home' }, ...NAV_SECTIONS.filter(has).map((id) => ({ id, label: NAV_LABELS[id]! }))]
  const navLink = 'block px-3 py-2 text-[0.875rem] whitespace-nowrap text-[var(--c-muted)] hover:text-[var(--c-ink)] aria-[current=location]:text-[var(--c-ink)] aria-[current=location]:shadow-[inset_0_-2px_0_var(--n-accent)]'

  const render: Record<Exclude<SectionId, 'hero' | 'contact'>, React.ReactNode> = {
    about: <About data={data} skillCount={top.length + rest.length} more={(['experience', 'skills', 'projects'] as const).find(has)} />,
    skills: <Skills top={top} rest={rest} />,
    projects: <Work data={data} />,
    experience: (
      <Timeline
        rows={data.experience.map((e, i) => ({
          key: String(i),
          when: dateRange(e.startDate, e.endDate),
          title: e.role || e.company,
          sub: e.role ? joinText([e.company, e.location]) : e.location,
          body: (
            <>
              {e.description && <p className={`${SMALL} mt-3`}>{e.description}</p>}
              {e.achievements.length > 0 && (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-[0.9375rem] leading-[1.6] marker:text-[var(--n-accent)]">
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
      <Timeline
        rows={data.education.map((e, i) => {
          const degree = joinText([e.degree, e.field], ' in ')
          return { key: String(i), when: dateRange(e.startDate, e.endDate), title: degree ?? e.institution, sub: degree ? e.institution || null : null }
        })}
      />
    ),
    certifications: (
      <Timeline
        rows={data.certifications.map((c, i) => ({
          key: String(i),
          when: c.date,
          title: c.name,
          sub: c.issuer,
          body: c.credentialUrl ? (
            <p className="mt-3 text-[0.875rem] font-semibold">
              <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className="text-[var(--n-accent)] underline underline-offset-4">
                View credential
              </TrackedLink>
            </p>
          ) : null,
        }))}
      />
    ),
  }

  return (
    <div
      className="min-h-screen bg-[var(--c-bg)] text-[1rem] leading-[1.7] text-[var(--c-ink)] hyphens-manual [font-synthesis-weight:none]"
      // font-synthesis-weight: a single-weight font (DM Serif Display) stays crisp instead of being smeared into fake bold.
      style={
        {
          '--c-bg': `var(--portfolio-surface, ${p.bg})`,
          '--c-alt': `color-mix(in srgb, var(--portfolio-ink, ${p.ink}) 3%, var(--portfolio-surface, ${p.bg}))`,
          '--c-card': `color-mix(in srgb, var(--portfolio-ink, ${p.ink}) 5%, var(--portfolio-surface, ${p.card}))`,
          '--c-ink': `var(--portfolio-ink, ${p.ink})`,
          '--c-muted': `var(--portfolio-muted, ${p.muted})`,
          '--c-line': p.line,
          '--c-gap': D(4.5),
          '--form-error': p.error,
          // Accent as text: lightened on dark so it stays readable on cards too. Fills and glow use the exact accent.
          '--n-accent': dark ? 'color-mix(in srgb, var(--portfolio-accent) 68%, #fff)' : 'var(--portfolio-accent)',
          '--n-grad': 'linear-gradient(120deg, var(--portfolio-accent-fill), color-mix(in srgb, var(--portfolio-accent-fill) 45%, #2563eb))',
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-plus-jakarta), ui-sans-serif, sans-serif)',
          fontFamily: 'var(--portfolio-font-body, var(--font-plus-jakarta), ui-sans-serif, sans-serif)',
        } as React.CSSProperties
      }
    >
      {/* Without JavaScript nothing would reveal the animated parts, so show them. */}
      <noscript>
        <style>{NO_SCRIPT_CSS}</style>
      </noscript>

      <header className="sticky top-0 z-20 border-b border-[var(--c-line)] bg-[color-mix(in_srgb,var(--c-bg)_82%,transparent)] backdrop-blur-md">
        <div className={`${WRAP} relative flex items-center gap-4 py-3`}>
          <a href="#hero" aria-label={data.name ? `${data.name}, back to top` : 'Back to top'} className={`${HEADING} flex min-w-0 items-center gap-2 text-[1.0625rem] leading-none`}>
            <span className="text-[var(--n-accent)]" aria-hidden="true">
              &lt;/&gt;
            </span>
            <span className="truncate">{data.name ? (data.name.length > 18 ? initials(data.name) : data.name) : 'Portfolio'}</span>
          </a>
          {navItems.length > 1 && (
            <nav aria-label="Sections" className="ml-auto hidden @min-[48rem]:block">
              <SectionNav items={navItems} className="flex gap-1" linkClassName={navLink} />
            </nav>
          )}
          {has('contact') && (
            <a href="#contact" className={`${BTN_FILL} ml-auto shrink-0 !px-4 !py-2 @min-[48rem]:ml-0`}>
              Hire Me
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          {navItems.length > 1 && (
            <MobileMenu
              items={navItems}
              className={`@min-[48rem]:hidden ${has('contact') ? '' : 'ml-auto'}`}
              buttonClassName={`${RADIUS} flex h-10 w-10 items-center justify-center border border-[var(--c-line)]`}
              panelClassName={`${RADIUS} absolute inset-x-4 top-full mt-2 border border-[var(--c-line)] bg-[var(--c-card)] p-2 shadow-[0_24px_60px_-24px_#000]`}
              linkClassName="block rounded-md px-3 py-3 text-[0.9375rem] font-medium hover:bg-[var(--c-alt)]"
            />
          )}
        </div>
      </header>

      <main>
        <section id="hero" aria-labelledby="hero-title" className="scroll-mt-16 overflow-hidden">
          <div className={`${WRAP} grid items-center gap-12 py-[var(--c-gap)] @min-[64rem]:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]`}>
            <div className="min-w-0">
              {role && (
                <Reveal as="p" className={PILL}>
                  {role}
                </Reveal>
              )}
              <Reveal as="h1" i={1} id="hero-title" className={`${H1} mt-4`}>
                {data.name ? (
                  <>
                    Hi, I’m <span className="bg-clip-text text-transparent forced-colors:text-[CanvasText] [background-image:linear-gradient(120deg,var(--n-accent),color-mix(in_srgb,var(--n-accent)_50%,#38bdf8))]">{data.name}</span>
                  </>
                ) : (
                  (data.headline ?? 'Portfolio')
                )}
              </Reveal>
              {data.name && data.headline && (
                <Reveal as="p" i={2} className={`${HEADING} mt-3 text-[clamp(1.25rem,2.6cqi,1.625rem)] leading-[1.25] font-semibold`}>
                  {data.headline}
                </Reveal>
              )}
              {bio && (
                <Reveal as="p" i={3} className={`${BODY} mt-4 !max-w-[54ch]`}>
                  {bio}
                </Reveal>
              )}
              {(has('projects') || has('contact')) && (
                <Reveal i={4} className="mt-7 flex flex-wrap gap-3">
                  {has('projects') && (
                    <a href="#projects" className={BTN_FILL}>
                      View My Work
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  {has('contact') && (
                    <a href="#contact" className={BTN_LINE}>
                      Get in Touch
                    </a>
                  )}
                </Reveal>
              )}
              {top.length > 0 && (
                <Reveal i={5} className="mt-9">
                  <p className={`${EYEBROW_CLASS} mb-3`}>Technologies I work with</p>
                  <ul className="flex flex-wrap gap-2.5">
                    {top.slice(0, 7).map((s) => (
                      <li key={s.name} title={s.name}>
                        <TechBadge name={s.name} size="h-10 w-10 text-[14px]" />
                        <span className="sr-only">{s.name}</span>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>

            <Reveal i={2} className="relative mx-auto w-full max-w-[440px] @min-[64rem]:pr-10">
              <Float className="absolute inset-0 rounded-full bg-[var(--portfolio-accent-fill)] opacity-45 blur-3xl" />
              <div className="relative aspect-square overflow-hidden rounded-full p-1.5 [background:var(--n-grad)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- uploads are served by /api/images and placeholders are SVG */}
                <img src={heroImage.src} alt={heroImage.alt} decoding="async" className="h-full w-full rounded-full bg-[var(--c-alt)] object-cover" />
              </div>
              {data.name && <CodeCard name={data.name} skills={top.slice(0, 4).map((s) => s.name)} passion={data.headline} />}
            </Reveal>
          </div>
        </section>

        {sections.map((id, i) =>
          id === 'hero' ? null : id === 'contact' ? (
            <section key={id} id={id} aria-labelledby="contact-title" className={`scroll-mt-16 py-[var(--c-gap)] ${i % 2 === 0 ? 'bg-[var(--c-alt)]' : ''}`}>
              <div className={`${WRAP} grid items-start gap-10 @min-[64rem]:grid-cols-2`}>
                <Reveal>
                  <p className={`${EYEBROW_CLASS} mb-3`}>Let’s work together</p>
                  <h2 id="contact-title" className={H2}>
                    Have a project in mind?
                  </h2>
                  <p className={`${BODY} mt-3 !max-w-[46ch]`}>I’m always open to new projects and opportunities. Send me a message and I’ll get back to you.</p>
                  <a href="#contact-form" className={`${BTN_FILL} mt-6`}>
                    Get in Touch
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                  {socials.length > 0 && (
                    <ul className="mt-8 flex flex-wrap gap-2.5">
                      {socials.map((c) => (
                        <li key={c.key}>
                          <ContactAnchor contact={c} aria-label={c.label} className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--c-line)] hover:border-[var(--n-accent)] hover:text-[var(--n-accent)]">
                            <ContactIcon k={c.key} />
                          </ContactAnchor>
                        </li>
                      ))}
                    </ul>
                  )}
                  {direct.length > 0 && (
                    <ul className="mt-6 space-y-3">
                      {direct.map((c) => (
                        <li key={c.key} className="min-w-0">
                          <ContactAnchor contact={c} className="inline-flex max-w-full items-center gap-3 text-[0.9375rem] underline-offset-4 hover:underline [overflow-wrap:anywhere]">
                            <span className="shrink-0 text-[var(--n-accent)]">
                              <ContactIcon k={c.key} />
                            </span>
                            {c.display}
                          </ContactAnchor>
                        </li>
                      ))}
                    </ul>
                  )}
                </Reveal>
                <Reveal i={1} id="contact-form" className={`${CARD} scroll-mt-24 p-6 @min-[40rem]:p-8`}>
                  <ContactForm mailto={data.contacts.find((c) => c.key === 'email')?.href} preview={preview} buttonClassName={BTN_FILL} />
                </Reveal>
              </div>
            </section>
          ) : (
            <Section key={id} id={id} alt={i % 2 === 0}>
              {render[id]}
            </Section>
          )
        )}
      </main>

      <footer className="border-t border-[var(--c-line)] py-7">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-4 text-[0.875rem] text-[var(--c-muted)]`}>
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
