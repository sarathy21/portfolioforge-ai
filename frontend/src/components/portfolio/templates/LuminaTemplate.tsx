import type React from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Code2,
  Cpu,
  Globe,
  Layers,
  Mail,
  MapPin,
  Palette,
  Phone,
  Sparkles,
} from 'lucide-react'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  NO_SCRIPT_CSS,
  PLACEHOLDER_AVATARS,
  cardText,
  cleanTitle,
  dateRange,
  initials,
  isRealSkill,
  joinText,
  pickSkills,
  placeholderCover,
  polishPortfolio,
  preparePortfolio,
  type ContactLink,
  type PreparedPortfolio,
} from '../shared'
import { Github, Linkedin } from '../icons'
import { ContactAnchor, ProjectAnchor } from '../links'
import { ContactForm, CountUp, Float, GrowBar, MobileMenu, Reveal, SectionNav } from '../motion'
import { skillPercent } from './CrimsonTemplate'
import { TechBadge } from './NebulaTemplate'

// Lumina: an airy lavender-white designer portfolio with soft glass cards, concentric portrait rings,
// a 3-column selected work grid, expertise bars + tile grid, and a 5-step numbered journey.

const PALETTE = {
  light: {
    bg: '#F8F7FC',
    alt: '#F1EEF9',
    card: 'rgba(255, 255, 255, 0.82)',
    cardSolid: '#FFFFFF',
    ink: '#141226',
    muted: '#575372',
    line: '#E3DFF0',
    error: '#b42318',
  },
  dark: {
    bg: '#0C0B16',
    alt: '#121022',
    card: 'rgba(22, 20, 40, 0.82)',
    cardSolid: '#161428',
    ink: '#F3F2FA',
    muted: '#A8A4C4',
    line: '#262344',
    error: '#ffb4b4',
  },
}

const D = (rem: number) => `calc(${rem}rem*var(--portfolio-density,1))`
const WRAP = 'mx-auto w-full max-w-[1200px] px-4 @min-[40rem]:px-8'
const HEADING = '[font-family:var(--tpl-heading)] font-medium text-balance'
const H1 = `${HEADING} text-[clamp(2.5rem,5.4cqi,4rem)] leading-[1.06] tracking-[-0.03em]`
const H2 = `${HEADING} text-[clamp(1.75rem,3.4cqi,2.375rem)] leading-[1.15] tracking-[-0.025em]`
const H3 = '[font-family:var(--tpl-heading)] text-[1.125rem] leading-[1.35] font-semibold text-balance'
const EYEBROW = 'text-[0.75rem] leading-none font-semibold uppercase tracking-[0.12em] text-[var(--l-accent)]'
const BODY = 'max-w-[62ch] text-[1rem] leading-[1.7] text-pretty text-[var(--l-muted)]'
const SMALL = 'text-[0.9375rem] leading-[1.6] text-pretty text-[var(--l-muted)]'
const UI = 'text-[0.875rem]'
const RADIUS = 'rounded-[var(--portfolio-radius,14px)]'
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--l-accent)]'
const GLASS = `${RADIUS} min-w-0 border border-[var(--l-line)] bg-[var(--l-card)] backdrop-blur-md shadow-[0_12px_36px_-22px_color-mix(in_srgb,var(--portfolio-accent-fill)_24%,rgba(15,12,40,0.18))]`
const LIFT = 'motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-200 motion-safe:hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--portfolio-accent-fill)_45%,var(--l-line))] hover:shadow-[0_22px_48px_-24px_color-mix(in_srgb,var(--portfolio-accent-fill)_36%,rgba(15,12,40,0.22))]'
const BTN_CORE = `${RADIUS} items-center justify-center gap-2 px-5 py-3 ${UI} font-semibold whitespace-nowrap transition-all duration-150 ${FOCUS}`
const BTN_FILL = `inline-flex ${BTN_CORE} [background:var(--l-grad)] text-[var(--portfolio-on-accent-fill)] shadow-[0_10px_28px_-10px_color-mix(in_srgb,var(--portfolio-accent-fill)_65%,transparent)] hover:opacity-95`
const BTN_LINE_CORE = `${BTN_CORE} border border-[var(--l-line)] bg-[var(--l-card)] text-[var(--l-ink)] hover:border-[var(--l-accent)] hover:text-[var(--l-accent)]`
const BTN_LINE = `inline-flex ${BTN_LINE_CORE}`

const SERVICE_ICONS = [Palette, Layers, Code2, Sparkles] as const

function ContactIcon({ k }: { k: ContactLink['key'] }) {
  const cls = 'h-4 w-4'
  if (k === 'email') return <Mail className={cls} aria-hidden="true" />
  if (k === 'phone') return <Phone className={cls} aria-hidden="true" />
  if (k === 'github') return <Github className={cls} aria-hidden="true" />
  if (k === 'linkedin') return <Linkedin className={cls} aria-hidden="true" />
  return <Globe className={cls} aria-hidden="true" />
}

/** Splits a headline so the trailing phrase renders in the accent colour; falls back to plain text for single words. */
function splitHeadline(headline: string): { lead: string; accent: string | null } {
  const sep = headline.match(/^(.+?\s+(?:&|and|\|)\s+)(.+)$/i)
  if (sep) return { lead: sep[1], accent: sep[2] }
  const words = headline.trim().split(/\s+/)
  if (words.length >= 2) {
    const splitAt = words.length === 2 ? 1 : Math.ceil(words.length / 2)
    return { lead: words.slice(0, splitAt).join(' ') + ' ', accent: words.slice(splitAt).join(' ') }
  }
  return { lead: headline, accent: null }
}

function yearsOfExperience(data: PreparedPortfolio): number {
  const years = data.experience.map((e) => Number(e.startDate?.match(/(19|20)\d{2}/)?.[0])).filter((y) => y > 0)
  return years.length ? Math.max(0, new Date().getFullYear() - Math.min(...years)) : 0
}

/** Decorative glass card showing the owner's top 4 real skills with toggle-style indicators. */
function DesignSystemCard({ skills }: { skills: string[] }) {
  if (skills.length === 0) return null
  return (
    <div
      aria-hidden="true"
      className={`${GLASS} hidden w-[235px] p-3.5 @min-[64rem]:block`}
    >
      <div className="mb-2.5 flex items-center justify-between text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--l-muted)]">
        <span>Design System</span>
        <span className="h-2 w-2 rounded-full bg-[var(--portfolio-accent-fill)]" />
      </div>
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--portfolio-accent-fill)_30%,var(--l-line))] bg-[color-mix(in_srgb,var(--portfolio-accent-fill)_10%,transparent)]">
          <span className="h-5 w-5 rounded-full border-2 border-[var(--portfolio-accent-fill)]" />
        </span>
        <ul className="min-w-0 flex-1 space-y-1.5">
          {skills.slice(0, 4).map((s, i) => (
            <li key={s} className="flex items-center justify-between gap-2 text-[0.75rem]">
              <span className="truncate font-medium text-[var(--l-ink)]">{s}</span>
              <span
                className={`inline-flex h-3 w-5 shrink-0 items-center rounded-full p-0.5 ${
                  i % 2 === 0 ? 'justify-end bg-[var(--portfolio-accent-fill)]' : 'justify-start bg-[var(--l-line)]'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-white" />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** Decorative glass card with an abstract neural-line / sparkline inline SVG. */
function InterfaceCard() {
  return (
    <div aria-hidden="true" className={`${GLASS} hidden w-[200px] p-3.5 @min-[64rem]:block`}>
      <div className="mb-2 flex items-center justify-between text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--l-muted)]">
        <span className="flex items-center gap-1.5">
          <Cpu className="h-3.5 w-3.5 text-[var(--l-accent)]" />
          Interface
        </span>
        <span>···</span>
      </div>
      <svg viewBox="0 0 180 64" className="h-14 w-full" fill="none">
        <defs>
          <linearGradient id="lumina-spark" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--portfolio-accent-fill)" stopOpacity="0.2" />
            <stop offset="50%" stopColor="var(--portfolio-accent-fill)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--portfolio-accent-fill)" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path
          d="M4 44 C26 44, 34 18, 56 26 C78 34, 84 12, 108 20 C132 28, 142 10, 176 16"
          stroke="url(#lumina-spark)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M4 52 C32 48, 46 36, 74 42 C102 48, 122 26, 176 34"
          stroke="var(--portfolio-accent-fill)"
          strokeOpacity="0.28"
          strokeWidth="1.4"
          strokeDasharray="3 4"
          strokeLinecap="round"
        />
        <circle cx="56" cy="26" r="3" fill="var(--portfolio-accent-fill)" />
        <circle cx="108" cy="20" r="3.5" fill="var(--portfolio-accent-fill)" />
        <circle cx="148" cy="15" r="2.5" fill="var(--portfolio-accent-fill)" />
      </svg>
    </div>
  )
}

function SelectedWork({ data }: { data: PreparedPortfolio }) {
  const showAllLink = data.projects.length > 3
  return (
    <section id="projects" aria-labelledby="projects-title" className="scroll-mt-20 py-[var(--l-gap)]">
      <div className={WRAP}>
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={`${EYEBROW} mb-2.5`}>Featured projects</p>
            <h2 id="projects-title" className={H2}>
              Selected Work
            </h2>
          </div>
          {showAllLink && (
            <a
              href="#projects-grid"
              className={`inline-flex items-center gap-1.5 text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-[var(--l-accent)] underline-offset-4 hover:underline ${FOCUS}`}
            >
              View all ({data.projects.length})
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </Reveal>

        <ul id="projects-grid" className="grid gap-6 @min-[40rem]:grid-cols-2 @min-[64rem]:grid-cols-3">
          {data.projects.map((p, i) => {
            const image = p.image ?? { src: placeholderCover(i), alt: '' }
            const category = p.technologies.slice(0, 2).join(' · ')
            return (
              <Reveal as="li" i={i} key={p.name} className={`${GLASS} ${LIFT} group flex flex-col overflow-hidden`}>
                <div className="aspect-[16/10] overflow-hidden border-b border-[var(--l-line)] bg-[var(--l-alt)]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- uploads are served by /api/images and placeholders are SVG */}
                  <img
                    src={image.src}
                    alt={image.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 items-start justify-between gap-3 p-5">
                  <div className="min-w-0 flex-1">
                    <h3 className={`${H3} line-clamp-2`}>{p.name}</h3>
                    {category && <p className="mt-1 text-[0.875rem] text-[var(--l-muted)]">{category}</p>}
                    {p.description && <p className={`${SMALL} mt-2 line-clamp-2`}>{cardText(p.description)}</p>}
                  </div>
                  {(p.url || p.github) && (
                    <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                      {p.url && (
                        <ProjectAnchor
                          project={p}
                          kind="url"
                          aria-label={`Open ${p.name}`}
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--l-line)] text-[var(--l-muted)] transition-colors hover:border-[var(--l-accent)] hover:text-[var(--l-accent)] ${FOCUS}`}
                        >
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </ProjectAnchor>
                      )}
                      {p.github && (
                        <ProjectAnchor
                          project={p}
                          kind="github"
                          aria-label={`Source code for ${p.name}`}
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--l-line)] text-[var(--l-muted)] transition-colors hover:border-[var(--l-accent)] hover:text-[var(--l-accent)] ${FOCUS}`}
                        >
                          <Github className="h-4 w-4" aria-hidden="true" />
                        </ProjectAnchor>
                      )}
                    </div>
                  )}
                </div>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/** 4 service cards derived strictly from real skill groups; omitted when fewer than 3 skill groups exist. */
function Services({ groups }: { groups: Array<{ category: string; names: string[] }> }) {
  if (groups.length < 3) return null
  const cards = groups.slice(0, 4)
  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-20 py-[var(--l-gap)]">
      <div className={WRAP}>
        <Reveal className="mb-10">
          <p className={`${EYEBROW} mb-2.5`}>Services</p>
          <h2 id="services-title" className={H2}>
            What I Do
          </h2>
        </Reveal>
        <ul className={`grid gap-5 @min-[40rem]:grid-cols-2 ${cards.length >= 4 ? '@min-[64rem]:grid-cols-4' : '@min-[64rem]:grid-cols-3'}`}>
          {cards.map((g, i) => {
            const Icon = SERVICE_ICONS[i % SERVICE_ICONS.length]
            const listed = g.names.slice(0, 3).join(', ')
            return (
              <Reveal as="li" i={i} key={g.category} className={`${GLASS} ${LIFT} flex flex-col p-5`}>
                <span
                  aria-hidden="true"
                  className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[color-mix(in_srgb,var(--portfolio-accent-fill)_25%,var(--l-line))] bg-[color-mix(in_srgb,var(--portfolio-accent-fill)_10%,transparent)] text-[var(--l-accent)]"
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className={H3}>{g.category}</h3>
                <p className={`${SMALL} mt-2`}>Focused on {listed}.</p>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

type Skill = PreparedPortfolio['skills'][number]

function Expertise({ top, rest }: { top: Skill[]; rest: Skill[] }) {
  const rated = top.filter((s) => skillPercent(s.proficiency) !== null)
  const tiles = top.slice(0, 10)
  return (
    <section id="skills" aria-labelledby="skills-title" className="scroll-mt-20 py-[var(--l-gap)]">
      <div className={WRAP}>
        <Reveal className="mb-10">
          <p className={`${EYEBROW} mb-2.5`}>Tools &amp; skills</p>
          <h2 id="skills-title" className={H2}>
            My Expertise
          </h2>
        </Reveal>

        <div className="grid items-start gap-10 @min-[64rem]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div>
            {rated.length > 0 ? (
              <ul className="space-y-5">
                {rated.map((s, i) => {
                  const pct = skillPercent(s.proficiency)!
                  return (
                    <Reveal as="li" i={i} key={s.name}>
                      <p className="mb-2 flex items-baseline justify-between gap-3 text-[0.9375rem] font-medium">
                        <span>{s.name}</span>
                        <span className="shrink-0 text-[0.8125rem] tabular-nums text-[var(--l-muted)]">{pct}%</span>
                      </p>
                      <span className="block h-1.5 overflow-hidden rounded-full bg-[var(--l-line)]">
                        <GrowBar percent={pct} className="block h-full rounded-full [background:var(--l-grad)]" />
                      </span>
                    </Reveal>
                  )
                })}
              </ul>
            ) : (
              <ul className="flex flex-wrap gap-2.5">
                {top.map((s) => (
                  <li
                    key={s.name}
                    className={`${GLASS} inline-flex items-center gap-2 px-3.5 py-2 text-[0.875rem] font-medium`}
                  >
                    {s.name}
                  </li>
                ))}
              </ul>
            )}

            {rest.length > 0 && (
              <details className="group mt-6">
                <summary className={`${BTN_LINE} cursor-pointer list-none !px-4 !py-2 [&::-webkit-details-marker]:hidden`}>
                  <span className="group-open:hidden">Show all skills ({rest.length} more)</span>
                  <span className="hidden group-open:inline">Show fewer skills</span>
                </summary>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {rest.map((s) => (
                    <li
                      key={s.name}
                      className="rounded-lg border border-[var(--l-line)] bg-[var(--l-card)] px-3 py-1.5 text-[0.8125rem] font-medium text-[var(--l-muted)]"
                    >
                      {s.name}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>

          <ul className="grid grid-cols-2 gap-3 @min-[30rem]:grid-cols-3 @min-[48rem]:grid-cols-5">
            {tiles.map((s, i) => (
              <Reveal
                as="li"
                i={i}
                key={s.name}
                className={`${GLASS} ${LIFT} flex flex-col items-center justify-center gap-2.5 px-3 py-4 text-center`}
              >
                <TechBadge name={s.name} size="h-10 w-10 text-[13px]" />
                <span className="line-clamp-1 text-[0.8125rem] font-medium text-[var(--l-ink)]">{s.name}</span>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

interface JourneyStep {
  key: string
  anchorId?: 'education' | 'certifications'
  title: string
  sub: string | null
  when: string | null
}

function Journey({ id, steps }: { id: 'experience' | 'education' | 'certifications'; steps: JourneyStep[] }) {
  if (steps.length === 0) return null
  const shown = steps.slice(0, 5)
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 py-[var(--l-gap)]">
      <div className={WRAP}>
        <Reveal className="mb-12">
          <p className={`${EYEBROW} mb-2.5`}>Background</p>
          <h2 id={`${id}-title`} className={H2}>
            Journey &amp; Milestones
          </h2>
        </Reveal>

        <div className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-[10%] left-[10%] hidden border-t-2 border-dotted border-[color-mix(in_srgb,var(--portfolio-accent-fill)_30%,var(--l-line))] @min-[64rem]:block"
          />
          <ol className={`grid gap-8 ${shown.length >= 5 ? '@min-[64rem]:grid-cols-5' : shown.length === 4 ? '@min-[64rem]:grid-cols-4' : '@min-[64rem]:grid-cols-3'}`}>
            {shown.map((step, i) => (
              <Reveal as="li" i={i} key={step.key} id={step.anchorId} className="relative flex scroll-mt-24 items-start gap-4 @min-[64rem]:flex-col @min-[64rem]:items-center @min-[64rem]:text-center">
                <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--portfolio-accent-fill)_35%,var(--l-line))] bg-[var(--l-card-solid)] text-[0.8125rem] font-semibold tabular-nums text-[var(--l-accent)] shadow-sm">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  {step.when && <p className="text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-[var(--l-accent)]">{step.when}</p>}
                  <h3 className="mt-1 text-[1rem] leading-snug font-semibold text-[var(--l-ink)]">{step.title}</h3>
                  {step.sub && <p className={`${SMALL} mt-1`}>{step.sub}</p>}
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function PaperPlaneSvg() {
  return (
    <svg viewBox="0 0 180 110" className="h-24 w-40 shrink-0" fill="none" aria-hidden="true">
      <path
        d="M12 92 C48 88, 72 72, 92 60"
        stroke="var(--portfolio-accent-fill)"
        strokeOpacity="0.4"
        strokeWidth="1.75"
        strokeDasharray="4 5"
        strokeLinecap="round"
      />
      <path d="M90 54 L164 20 L132 88 L108 66 Z" fill="color-mix(in srgb, var(--portfolio-accent-fill) 22%, transparent)" />
      <path d="M164 20 L108 66 L116 86 Z" fill="color-mix(in srgb, var(--portfolio-accent-fill) 48%, transparent)" />
      <path d="M90 54 L164 20 L132 88 L108 66 Z" stroke="var(--portfolio-accent-fill)" strokeOpacity="0.55" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

export default function LuminaTemplate({ portfolio, preview = false }: { portfolio: Portfolio; preview?: boolean }) {
  const data = polishPortfolio(preparePortfolio(portfolio))
  const dark = portfolio.content.specification.theme.mode === 'dark'
  const p = dark ? PALETTE.dark : PALETTE.light
  const name = cleanTitle(data.name) || null
  const { top, rest } = pickSkills(data.skills, 12)
  const totalSkills = top.length + rest.length

  const realSkillGroups = data.skillGroups
    .map((g) => ({ category: g.category, names: g.names.filter(isRealSkill) }))
    .filter((g): g is { category: string; names: string[] } => !!g.category && g.names.length > 0)

  const has = (id: SectionId) => data.sections.includes(id) && (id !== 'skills' || totalSkills > 0)
  const socials = data.contacts.filter((c) => c.key !== 'phone' && c.key !== 'email')
  const direct = data.contacts.filter((c) => c.key === 'phone' || c.key === 'email')
  const heroImage = data.heroImage ?? { src: PLACEHOLDER_AVATARS[0], alt: 'Placeholder portrait illustration' }
  const roleLabel = data.experience[0]?.role || data.headline || null
  const headlineParts = data.headline ? splitHeadline(data.headline) : null

  const stats = [
    { label: 'Years experience', n: yearsOfExperience(data), Icon: Briefcase },
    { label: 'Projects', n: data.projects.length, Icon: Code2 },
    { label: 'Skills', n: totalSkills, Icon: Layers },
    { label: 'Certifications', n: data.certifications.length, Icon: Award },
  ].filter((s) => s.n > 0).slice(0, 3)

  const journeySteps: JourneyStep[] = [
    ...data.experience.map((e, i) => ({
      key: `exp-${i}`,
      title: e.role || e.company,
      sub: e.role ? joinText([e.company, e.location]) : e.location,
      when: dateRange(e.startDate, e.endDate),
    })),
    ...data.education.map((e, i) => {
      const degree = joinText([e.degree, e.field], ' in ')
      return {
        key: `edu-${i}`,
        anchorId: i === 0 && has('experience') ? ('education' as const) : undefined,
        title: degree ?? e.institution,
        sub: degree ? e.institution || null : null,
        when: dateRange(e.startDate, e.endDate),
      }
    }),
    ...data.certifications.map((c, i) => ({
      key: `cert-${i}`,
      anchorId: i === 0 && (has('experience') || has('education')) ? ('certifications' as const) : undefined,
      title: c.name,
      sub: c.issuer,
      when: c.date,
    })),
  ]
  const journeyId: 'experience' | 'education' | 'certifications' | null = has('experience')
    ? 'experience'
    : has('education')
      ? 'education'
      : has('certifications')
        ? 'certifications'
        : null

  const navItems = [
    { id: 'hero', label: 'Home' },
    ...(has('projects') ? [{ id: 'projects', label: 'Projects' }] : []),
    ...(realSkillGroups.length >= 3 ? [{ id: 'services', label: 'Services' }] : []),
    ...(has('skills') ? [{ id: 'skills', label: 'Skills' }] : []),
    ...(journeyId && journeySteps.length > 0 ? [{ id: journeyId, label: 'Journey' }] : []),
    ...(has('contact') ? [{ id: 'contact', label: 'Contact' }] : []),
  ]
  const navLink =
    'block rounded-md px-3 py-2 text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-[var(--l-muted)] transition-colors hover:text-[var(--l-ink)] aria-[current=location]:text-[var(--l-accent)]'

  return (
    <div
      className="min-h-screen bg-[var(--l-bg)] text-[1rem] leading-[1.7] text-[var(--l-ink)] [font-synthesis-weight:none]"
      style={
        {
          '--l-bg': `var(--portfolio-surface, ${p.bg})`,
          '--l-alt': `var(--portfolio-surface, ${p.alt})`,
          '--l-card': p.card,
          '--l-card-solid': p.cardSolid,
          '--l-ink': `var(--portfolio-ink, ${p.ink})`,
          '--l-muted': `var(--portfolio-muted, ${p.muted})`,
          '--l-line': p.line,
          '--l-gap': D(4.5),
          '--form-error': p.error,
          '--l-accent': dark ? 'color-mix(in srgb, var(--portfolio-accent) 72%, #ffffff)' : 'color-mix(in srgb, var(--portfolio-accent) 82%, #1e1b4b)',
          '--l-grad': 'linear-gradient(135deg, var(--portfolio-accent-fill), color-mix(in srgb, var(--portfolio-accent-fill) 62%, #a78bfa))',
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-plus-jakarta), ui-sans-serif, sans-serif)',
          fontFamily: 'var(--portfolio-font-body, var(--font-inter), ui-sans-serif, sans-serif)',
          backgroundImage: `radial-gradient(ellipse 70% 40% at 80% 0%, color-mix(in srgb, var(--portfolio-accent-fill) 11%, transparent), transparent 70%), linear-gradient(color-mix(in srgb, var(--portfolio-accent-fill) 3.5%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--portfolio-accent-fill) 3.5%, transparent) 1px, transparent 1px)`,
          backgroundSize: '100% 100%, 48px 48px, 48px 48px',
        } as React.CSSProperties
      }
    >
      <noscript>
        <style>{NO_SCRIPT_CSS}</style>
      </noscript>

      <header className="sticky top-0 z-20 border-b border-[var(--l-line)] bg-[color-mix(in_srgb,var(--l-bg)_84%,transparent)] backdrop-blur-md">
        <div className={`${WRAP} relative flex items-center gap-4 py-3`}>
          <a href="#hero" aria-label={name ? `${name}, back to top` : 'Back to top'} className={`flex min-w-0 items-center gap-2.5 ${FOCUS}`}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl [background:var(--l-grad)] text-[0.875rem] font-bold text-[var(--portfolio-on-accent-fill)]">
              {initials(name)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[0.9375rem] leading-tight font-semibold text-[var(--l-ink)]">{name ?? 'Portfolio'}</span>
              {roleLabel && (
                <span className="block truncate text-[0.6875rem] leading-tight font-medium uppercase tracking-[0.1em] text-[var(--l-muted)]">
                  {roleLabel}
                </span>
              )}
            </span>
          </a>

          {navItems.length > 1 && (
            <nav aria-label="Sections" className="mx-auto hidden @min-[56rem]:block">
              <SectionNav items={navItems} className="flex items-center gap-1" linkClassName={navLink} />
            </nav>
          )}

          {has('contact') && (
            <a href="#contact" className={`${BTN_LINE_CORE} ml-auto hidden shrink-0 !px-4 !py-2 !text-[0.75rem] uppercase tracking-[0.08em] @min-[40rem]:inline-flex @min-[56rem]:ml-0`}>
              Let’s Talk
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}

          {navItems.length > 1 && (
            <MobileMenu
              items={navItems}
              className={`@min-[56rem]:hidden ${has('contact') ? '' : 'ml-auto'}`}
              buttonClassName={`${RADIUS} flex h-10 w-10 items-center justify-center border border-[var(--l-line)] bg-[var(--l-card)] ${FOCUS}`}
              panelClassName={`${RADIUS} absolute inset-x-4 top-full mt-2 border border-[var(--l-line)] bg-[var(--l-card-solid)] p-2 shadow-[0_24px_60px_-24px_rgba(15,12,40,0.3)]`}
              linkClassName="block rounded-md px-3 py-2.5 text-[0.9375rem] font-medium hover:bg-[var(--l-alt)]"
            />
          )}
        </div>
      </header>

      <main>
        <section id="hero" aria-labelledby="hero-title" className="scroll-mt-20 overflow-hidden">
          <div className={`${WRAP} grid items-center gap-12 py-[var(--l-gap)] @min-[64rem]:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]`}>
            <div className="min-w-0">
              <Reveal as="p" className="inline-flex items-center gap-1.5 rounded-full border border-[var(--l-line)] bg-[var(--l-card)] px-3.5 py-1.5 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-[var(--l-muted)] shadow-xs">
                Hello, I’m
              </Reveal>

              <Reveal as="h1" i={1} id="hero-title" className={`${H1} mt-4`}>
                {name ?? data.headline ?? 'Portfolio'}
              </Reveal>

              {name && headlineParts && (
                <Reveal as="p" i={2} className={`${HEADING} mt-3 text-[clamp(1.25rem,2.7cqi,1.75rem)] leading-[1.25] font-normal text-[var(--l-muted)]`}>
                  <span>{headlineParts.lead}</span>
                  {headlineParts.accent && <span className="font-medium text-[var(--l-accent)]">{headlineParts.accent}</span>}
                </Reveal>
              )}

              {data.bio && (
                <Reveal as="p" i={3} id="about" className={`${BODY} mt-4 !max-w-[54ch] scroll-mt-20`}>
                  {data.bio}
                </Reveal>
              )}

              {(has('projects') || has('contact')) && (
                <Reveal i={4} className="mt-7 flex flex-wrap gap-3">
                  {has('projects') && (
                    <a href="#projects" className={BTN_FILL}>
                      View My Work
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                  {has('contact') && (
                    <a href="#contact" className={BTN_LINE}>
                      Get in Touch
                    </a>
                  )}
                </Reveal>
              )}

              {stats.length > 0 && (
                <Reveal i={5} className="mt-10 border-t border-[var(--l-line)] pt-7">
                  <dl className="flex flex-wrap gap-x-10 gap-y-5">
                    {stats.map((s) => (
                      <div key={s.label} className="flex items-center gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--l-line)] bg-[var(--l-card)] text-[var(--l-accent)]"
                        >
                          <s.Icon className="h-4 w-4" />
                        </span>
                        <div className="flex flex-col-reverse">
                          <dt className="text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-[var(--l-muted)]">{s.label}</dt>
                          <dd className={`${HEADING} text-[1.5rem] leading-none font-semibold tabular-nums`}>
                            <CountUp to={s.n} />
                            {s.label === 'Years experience' ? '+' : ''}
                          </dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                </Reveal>
              )}
            </div>

            <Reveal i={2} className="relative mx-auto flex w-full max-w-[440px] items-center justify-center py-6 @min-[64rem]:py-10">
              <Float className="pointer-events-none absolute inset-6 rounded-full bg-[var(--portfolio-accent-fill)] opacity-20 blur-3xl" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[340px] w-[340px] rounded-full border border-[color-mix(in_srgb,var(--portfolio-accent-fill)_18%,transparent)] @min-[40rem]:h-[400px] @min-[40rem]:w-[400px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-[290px] w-[290px] rounded-full border border-[color-mix(in_srgb,var(--portfolio-accent-fill)_26%,transparent)] @min-[40rem]:h-[340px] @min-[40rem]:w-[340px]"
              />
              <div className="relative aspect-square w-64 overflow-hidden rounded-full border border-[var(--l-line)] bg-[var(--l-card)] p-2 shadow-[0_24px_60px_-24px_color-mix(in_srgb,var(--portfolio-accent-fill)_32%,rgba(15,12,40,0.25))] @min-[40rem]:w-72 @min-[64rem]:-translate-x-4">
                {/* eslint-disable-next-line @next/next/no-img-element -- uploads are served by /api/images and placeholders are SVG */}
                <img src={heroImage.src} alt={heroImage.alt} decoding="async" className="h-full w-full rounded-full bg-[var(--l-alt)] object-cover" />
              </div>

              <Float className="absolute -top-2 right-0 @min-[64rem]:-right-3">
                <InterfaceCard />
              </Float>
              <Float className="absolute right-0 -bottom-2 @min-[64rem]:-right-3">
                <DesignSystemCard skills={top.slice(0, 4).map((s) => s.name)} />
              </Float>
            </Reveal>
          </div>
        </section>

        {has('projects') && <SelectedWork data={data} />}

        <Services groups={realSkillGroups} />

        {has('skills') && <Expertise top={top} rest={rest} />}

        {journeyId && <Journey id={journeyId} steps={journeySteps} />}

        {has('contact') && (
          <section id="contact" aria-labelledby="contact-title" className="scroll-mt-20 py-[var(--l-gap)]">
            <div className={WRAP}>
              <div className={`${GLASS} overflow-hidden bg-[linear-gradient(135deg,color-mix(in_srgb,var(--portfolio-accent-fill)_8%,var(--l-card-solid)),var(--l-card))] p-6 @min-[40rem]:p-10`}>
                <div className="grid items-start gap-10 @min-[64rem]:grid-cols-2">
                  <Reveal>
                    <p className={`${EYEBROW} mb-2.5`}>Let’s work together</p>
                    <h2 id="contact-title" className={H2}>
                      Have a Project in Mind?
                    </h2>
                    <p className={`${BODY} mt-3 !max-w-[46ch]`}>
                      Open to new collaborations, product design, and creative engineering work.
                    </p>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-6">
                      <div className="space-y-3">
                        {direct.map((c) => (
                          <div key={c.key} className="min-w-0">
                            <ContactAnchor
                              contact={c}
                              className={`inline-flex max-w-full items-center gap-3 text-[0.9375rem] font-medium underline-offset-4 hover:underline [overflow-wrap:anywhere] ${FOCUS}`}
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--l-line)] bg-[var(--l-card-solid)] text-[var(--l-accent)]">
                                <ContactIcon k={c.key} />
                              </span>
                              <span>{c.display}</span>
                            </ContactAnchor>
                          </div>
                        ))}
                        {data.location && (
                          <p className="inline-flex items-center gap-3 text-[0.9375rem] text-[var(--l-muted)]">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--l-line)] bg-[var(--l-card-solid)] text-[var(--l-accent)]">
                              <MapPin className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span>{data.location}</span>
                          </p>
                        )}
                      </div>
                      <PaperPlaneSvg />
                    </div>
                  </Reveal>

                  <Reveal i={1} id="contact-form" className={`${GLASS} scroll-mt-24 bg-[var(--l-card-solid)] p-5 @min-[40rem]:p-7`}>
                    <ContactForm mailto={data.contacts.find((c) => c.key === 'email')?.href} preview={preview} buttonClassName={BTN_FILL} />
                  </Reveal>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-[var(--l-line)] bg-[var(--l-card)] py-10">
        <div className={`${WRAP} grid gap-8 @min-[48rem]:grid-cols-[1.4fr_1fr_1fr]`}>
          <div>
            <a href="#hero" className={`inline-flex items-center gap-2.5 ${FOCUS}`}>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl [background:var(--l-grad)] text-[0.875rem] font-bold text-[var(--portfolio-on-accent-fill)]">
                {initials(name)}
              </span>
              <span>
                <span className="block text-[0.9375rem] font-semibold text-[var(--l-ink)]">{name ?? 'Portfolio'}</span>
                {roleLabel && <span className="block text-[0.6875rem] uppercase tracking-[0.1em] text-[var(--l-muted)]">{roleLabel}</span>}
              </span>
            </a>
            <p className={`${SMALL} mt-3 max-w-[36ch]`}>
              © {new Date().getFullYear()} {name ?? 'Portfolio'}. Created with PortfolioForge.
            </p>
          </div>

          {navItems.length > 1 && (
            <div>
              <p className={`${EYEBROW} mb-3`}>Quick links</p>
              <ul className="space-y-2 text-[0.875rem] text-[var(--l-muted)]">
                {navItems.slice(1).map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className={`hover:text-[var(--l-accent)] ${FOCUS}`}>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {socials.length > 0 && (
            <div>
              <p className={`${EYEBROW} mb-3`}>Follow</p>
              <ul className="space-y-2 text-[0.875rem] text-[var(--l-muted)]">
                {socials.map((c) => (
                  <li key={c.key}>
                    <ContactAnchor contact={c} className={`inline-flex items-center gap-2 hover:text-[var(--l-accent)] ${FOCUS}`}>
                      <ContactIcon k={c.key} />
                      <span>{c.label}</span>
                    </ContactAnchor>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </footer>
    </div>
  )
}
