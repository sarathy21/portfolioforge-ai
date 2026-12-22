import type React from 'react'
import { Bricolage_Grotesque, Instrument_Serif } from 'next/font/google'
import { ArrowUpRight } from 'lucide-react'
import type { Portfolio } from '@/types/portfolio'
import {
  NO_SCRIPT_CSS,
  PLACEHOLDER_AVATARS,
  cleanTitle,
  dateRange,
  isRealSkill,
  joinText,
  pickSkills,
  placeholderCover,
  polishPortfolio,
  preparePortfolio,
  techBadge,
  type PreparedPortfolio,
  type PreparedProject,
} from '../shared'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'
import { ContactForm, Reveal } from '../motion'
import { BentoReveal, CopyEmail, Float, HeroHighlight, HeroIn, LimeHighlight, RequestNav, RequestProgress, Ring, ScrollLink, type Chapter } from './request-client'
import { Journey3D } from './journey3d-client'

// Request: a port of the sarathy.me design ("The Request"). A floating pill nav, an arch-portrait hero, numbered
// chapters (Curiosity, Build, Stack, Journey, Response) in bento cards, a git-log journey and a travelling
// progress bar. Chapters without data are left out and the rest are renumbered.

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-request-display', display: 'swap' })
const serif = Instrument_Serif({ subsets: ['latin'], variable: '--font-request-serif', weight: '400', style: ['normal', 'italic'], display: 'swap' })

const PALETTE = {
  light: { canvas: '#F5F6FA', surface: '#FFFFFF', line: '#DCDFEC', ink: '#0E1330', body: '#3A3F60', muted: '#55597A', liveText: '#0B7A4B', error: '#b42318' },
  dark: { canvas: '#0B0F26', surface: '#121734', line: '#2A3160', ink: '#F2F3FA', body: '#BCC1DB', muted: '#9298BA', liveText: '#4ADE9B', error: '#ffb4b4' },
}

const CHAPTERS = {
  about: { id: 'about', label: 'Curiosity' },
  projects: { id: 'projects', label: 'Build' },
  skills: { id: 'skills', label: 'Stack' },
  journey: { id: 'experience', label: 'Journey' },
  contact: { id: 'contact', label: 'Response' },
} as const

const D = (rem: number) => `calc(${rem}rem*var(--portfolio-density,1))`
const MONO = 'font-[family-name:var(--r-mono)]'
const DISPLAY = 'font-[family-name:var(--r-display)]'
const SERIF = 'font-[family-name:var(--r-serif)]'
const CARD_R = 'rounded-[var(--portfolio-radius,16px)]'
const CARD = `${CARD_R} border border-[var(--r-line)] bg-[var(--r-surface)] shadow-[0_2px_10px_rgba(14,19,48,0.03)] hover:border-[var(--r-primary)]/40 hover:shadow-[0_10px_28px_rgba(14,19,48,0.06)] transition-[border-color,box-shadow,transform] duration-300 ease-out`
const CARD_FEATURE = `${CARD_R} border border-[var(--r-ink)]/15 bg-[var(--r-canvas)] shadow-[0_4px_20px_rgba(14,19,48,0.04)] hover:border-[var(--r-primary)]/45 hover:shadow-[0_14px_34px_rgba(14,19,48,0.08)] transition-[border-color,box-shadow,transform] duration-300 ease-out`
const LABEL = `${MONO} text-[11px] uppercase tracking-[0.12em] text-[var(--r-muted)]`
const TAG = `${MONO} rounded-full border border-[var(--r-line)] bg-[var(--r-canvas)] px-2.5 py-1 text-[11px] text-[var(--r-body)]`
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--r-primary)]'
const BTN_PRIMARY = `group inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--r-primary)] px-6 py-3.5 text-sm font-medium text-[var(--r-on-primary)] transition-colors hover:bg-[var(--r-ink)] hover:text-[var(--r-canvas)] ${FOCUS}`
const BTN_LINE = `inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--r-line)] bg-[var(--r-surface)] px-6 py-3.5 text-sm font-medium text-[var(--r-ink)] transition-colors hover:border-[var(--r-primary)] hover:text-[var(--r-primary-text)] ${FOCUS}`
const WRAP = 'mx-auto w-full max-w-[1320px] px-6 md:px-10 lg:px-14'
const pad = (i: number) => String(i + 1).padStart(2, '0')

/** Column spans for n cards in a 12-column row: three to a row, with a short last row widened to fill it. */
function spans(n: number): number[] {
  if (n === 1) return [12]
  if (n === 2) return [6, 6]
  if (n % 3 === 0) return Array(n).fill(4)
  if (n % 3 === 2) return [6, 6, ...Array(n - 2).fill(4)]
  return [6, 6, 6, 6, ...Array(n - 4).fill(4)]
}
const SPAN_CLASS: Record<number, string> = { 4: 'lg:col-span-4', 6: 'lg:col-span-6', 12: 'lg:col-span-12' }

function ChapterHeader({ number, title, href, linkLabel }: { number: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <Reveal className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--r-line)] pb-8">
      <div className="flex items-center gap-3">
        <span className={`${MONO} rounded-full bg-[var(--r-primary)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--r-primary-text)]`}>{number}</span>
        <span className={`${MONO} text-xs uppercase tracking-[0.14em] text-[var(--r-muted)]`}>{title}</span>
      </div>
      {href && linkLabel && (
        <a href={href} className={`${MONO} inline-flex items-center gap-1.5 text-xs text-[var(--r-primary-text)] transition-colors hover:text-[var(--r-ink)] ${FOCUS}`}>
          <span>{linkLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}
    </Reveal>
  )
}

function Chapter({ id, tone, children }: { id: string; tone: 'canvas' | 'surface'; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-24 border-t border-[var(--r-line)] ${tone === 'surface' ? 'bg-[var(--r-surface)]' : 'bg-[var(--r-canvas)]'}`} style={{ paddingBlock: D(5.5) }}>
      <div className={WRAP}>{children}</div>
    </section>
  )
}

function TechInitials({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className={`${MONO} inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[var(--r-primary)]/10 text-[9px] font-semibold text-[var(--r-primary-text)]`}>
      {techBadge(name).label}
    </span>
  )
}

/** One bento fact card for the Curiosity chapter. */
interface Fact {
  key: string
  heading: React.ReactNode
  body: string
  note?: string
}

function About({ journey, headline, facts, number }: { journey: boolean; headline: string | null; facts: Fact[]; number: string }) {
  const words = (headline ?? '').split(/\s+/).filter(Boolean)
  const tail = words.length > 2 ? 2 : 1
  const rowSpans = spans(facts.length)
  return (
    <Chapter id="about" tone="surface">
      <ChapterHeader number={number} title="Curiosity — Origin" href={journey ? '#experience' : undefined} linkLabel="See the journey" />
      {words.length > 0 && (
        <Reveal className="pt-10 pb-10 md:pt-12 md:pb-12">
          <h2 id="about-title" className={`${DISPLAY} max-w-5xl text-[clamp(2.15rem,5.4cqi,4.5rem)] leading-[1.08] font-bold tracking-[-0.03em] text-balance text-[var(--r-ink)]`}>
            {words.slice(0, words.length - tail).join(' ')}{' '}
            <LimeHighlight delay={0.12}>{words.slice(words.length - tail).join(' ')}</LimeHighlight>
          </h2>
        </Reveal>
      )}
      {words.length === 0 && (
        <h2 id="about-title" className="sr-only">
          About
        </h2>
      )}
      <div className="grid grid-cols-1 items-stretch gap-3.5 sm:gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5" role="list" aria-label="About, at a glance">
        {facts.map((f, i) => {
          const featured = i === 0
          const span = SPAN_CLASS[rowSpans[i]] ?? 'lg:col-span-4'
          return (
            <BentoReveal key={f.key} delay={Math.min(i * 0.035, 0.21)} className={`flex ${featured && facts.length > 1 ? 'md:col-span-2' : ''} ${span}`}>
              <article role="listitem" className={`flex h-full w-full flex-col justify-between hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 ${featured ? `${CARD_FEATURE} p-5 sm:p-6 lg:p-7` : `${CARD} p-5 sm:p-6`}`}>
                <div>
                  {featured && <div aria-hidden="true" className="mb-4 h-[3px] w-10 bg-[#D6F25B]" />}
                  <h3 className={`${DISPLAY} font-bold tracking-[-0.02em] text-[var(--r-ink)] ${featured ? 'text-2xl leading-[1.1] lg:text-[1.75rem]' : 'text-lg leading-[1.15] lg:text-[1.22rem]'}`}>{f.heading}</h3>
                  <p className={`mt-3 max-w-[62ch] leading-[1.65] text-pretty text-[var(--r-body)] ${featured ? 'text-[0.9375rem] sm:text-base lg:text-[1.0625rem]' : 'text-sm lg:text-[0.9375rem]'}`}>{f.body}</p>
                </div>
                {f.note && (
                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-[var(--r-line)] pt-4">
                    <span className={LABEL}>{f.note}</span>
                    <span aria-hidden="true" className="h-2 w-2 shrink-0 border border-[var(--r-ink)]/20 bg-[#D6F25B]" />
                  </div>
                )}
              </article>
            </BentoReveal>
          )
        })}
      </div>
    </Chapter>
  )
}

function StackPanel({ project }: { project: PreparedProject }) {
  const tech = project.technologies.slice(0, 5)
  return (
    <div className={`${CARD_R} flex w-full flex-col justify-between overflow-hidden border border-[var(--r-line)] bg-[var(--r-canvas)]`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={project.image?.src ?? placeholderCover(0)} alt={project.image?.alt ?? ''} loading="lazy" width={1200} height={750} className="aspect-[16/10] w-full border-b border-[var(--r-line)] object-cover" />
      {tech.length > 0 && (
        <div className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--r-line)] pb-3.5">
            <span className={`${MONO} text-[10px] uppercase tracking-[0.13em] text-[var(--r-muted)]`}>Technology Stack</span>
            <span className={`${MONO} text-[10px] font-semibold text-[var(--r-primary-text)]`}>{project.technologies.length} Tools</span>
          </div>
          <ol className="divide-y divide-[var(--r-line)]">
            {tech.map((t, i) => (
              <li key={t} className="flex items-baseline gap-3 py-3 first:pt-3.5 last:pb-0">
                <span className={`${MONO} shrink-0 text-[10px] font-semibold text-[var(--r-primary-text)]`}>{pad(i)}</span>
                <span className="min-w-0 text-xs font-semibold [overflow-wrap:anywhere] text-[var(--r-ink)]">{t}</span>
              </li>
            ))}
          </ol>
          {project.technologies.length > tech.length && (
            <p className={`${MONO} mt-4 border-t border-[var(--r-line)] pt-3 text-[10px] tracking-[0.11em] text-[var(--r-muted)] uppercase`}>+{project.technologies.length - tech.length} more tools</p>
          )}
        </div>
      )}
    </div>
  )
}

function ProjectLinks({ project, size }: { project: PreparedProject; size: 'lg' | 'sm' }) {
  if (!project.url && !project.github) return null
  return (
    <div className={`flex flex-wrap items-center ${size === 'lg' ? 'gap-3 pt-1' : 'gap-x-5 gap-y-2'}`}>
      <ProjectAnchor
        project={project}
        kind="url"
        className={size === 'lg' ? `group inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--r-ink)] px-5 py-2.5 text-sm font-medium text-[var(--r-canvas)] transition-colors hover:bg-[var(--r-primary)] hover:text-[var(--r-on-primary)] ${FOCUS}` : `group inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-[var(--r-primary-text)] transition-colors hover:text-[var(--r-ink)] ${FOCUS}`}
      >
        {size === 'lg' ? 'Live project' : 'View live'}
        <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
      </ProjectAnchor>
      <ProjectAnchor
        project={project}
        kind="github"
        className={size === 'lg' ? `inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[var(--r-line)] bg-[var(--r-surface)] px-4 py-2.5 text-sm font-medium text-[var(--r-ink)] transition-colors hover:border-[var(--r-primary)] hover:text-[var(--r-primary-text)] ${FOCUS}` : `inline-flex min-h-[36px] items-center gap-1.5 text-sm font-medium text-[var(--r-body)] transition-colors hover:text-[var(--r-ink)] ${FOCUS}`}
      >
        GitHub
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </ProjectAnchor>
    </div>
  )
}

function Build({ projects, number, title }: { projects: PreparedProject[]; number: string; title: string }) {
  const [featured, ...rest] = projects
  const rowSpans = spans(rest.length)
  return (
    <Chapter id="projects" tone="canvas">
      <ChapterHeader number={number} title={`${title} — ${projects.length} ${projects.length === 1 ? 'Case Study' : 'Case Studies'}`} />
      <div className="grid grid-cols-1 items-end gap-6 pt-10 pb-10 md:pt-12 md:pb-12 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-7">
          <h2 id="projects-title" className={`${DISPLAY} text-[clamp(2rem,4.4cqi,3.35rem)] leading-[1.08] font-bold tracking-[-0.028em] text-balance text-[var(--r-ink)]`}>
            {projects.length === 1 ? 'One idea turned into a' : `${projects.length} ideas turned into`} <LimeHighlight delay={0.12}>structured</LimeHighlight>{' '}
            <span className={`${SERIF} font-normal italic text-[var(--r-primary-text)]`}>systems.</span>
          </h2>
        </Reveal>
        <Reveal i={1} className="lg:col-span-5">
          <p className="max-w-[46ch] text-sm leading-relaxed text-[var(--r-body)] md:text-base lg:ml-auto">Each entry documents what the project does, the technologies behind it, and where to see it.</p>
        </Reveal>
      </div>

      <ul className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5" aria-label="Selected projects">
        <BentoReveal delay={0.04} className="flex md:col-span-2 lg:col-span-12">
          <li className="flex w-full list-none">
            <article className={`${CARD_R} w-full border border-[var(--r-ink)]/15 bg-[var(--r-surface)] p-6 shadow-[0_4px_20px_rgba(14,19,48,0.04)] transition-[border-color,box-shadow] duration-300 ease-out hover:border-[var(--r-primary)]/45 hover:shadow-[0_14px_34px_rgba(14,19,48,0.08)] sm:p-7 lg:p-9`}>
              <div className="grid grid-cols-1 items-stretch gap-7 lg:grid-cols-12 lg:gap-9">
                <div className="flex flex-col justify-between gap-6 lg:col-span-7">
                  <div>
                    <div aria-hidden="true" className="mb-4 h-[3px] w-10 bg-[#D6F25B]" />
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <span className={`${MONO} text-xs font-semibold text-[var(--r-primary-text)]`}>{pad(0)}</span>
                        <span aria-hidden="true" className="text-[var(--r-line)]">
                          /
                        </span>
                        <span className={LABEL}>Featured</span>
                      </div>
                    </div>
                    <h3 className={`${DISPLAY} text-2xl leading-[1.08] font-bold tracking-[-0.025em] text-balance text-[var(--r-ink)] sm:text-3xl lg:text-[2.25rem]`}>{featured.name}</h3>
                    {featured.description && <p className="mt-4 max-w-[58ch] text-sm leading-[1.68] text-pretty text-[var(--r-body)] sm:text-base">{featured.description}</p>}
                  </div>
                  <div className="space-y-4">
                    {featured.technologies.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--r-line)] pt-4">
                        {featured.technologies.slice(0, 6).map((t) => (
                          <span key={t} className={TAG}>
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                    <ProjectLinks project={featured} size="lg" />
                  </div>
                </div>
                <div className="flex lg:col-span-5">
                  <StackPanel project={featured} />
                </div>
              </div>
            </article>
          </li>
        </BentoReveal>

        {rest.map((p, i) => (
          <BentoReveal key={p.name} delay={Math.min(0.06 + i * 0.04, 0.24)} className={`flex ${SPAN_CLASS[rowSpans[i]] ?? 'lg:col-span-4'} ${rest.length % 2 === 1 && i === rest.length - 1 ? 'md:col-span-2' : 'md:col-span-1'}`}>
            <li className="flex w-full list-none">
              <article className={`${CARD} flex h-full w-full flex-col justify-between p-5 hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 sm:p-6`}>
                <div>
                  <div className="mb-4 flex items-center gap-2">
                    <span className={`${MONO} text-xs font-semibold text-[var(--r-primary-text)]`}>{pad(i + 1)}</span>
                    {p.featured && (
                      <>
                        <span aria-hidden="true" className="text-[var(--r-line)]">
                          /
                        </span>
                        <span className={LABEL}>Featured</span>
                      </>
                    )}
                  </div>
                  <h3 className={`${DISPLAY} text-xl leading-[1.15] font-bold tracking-[-0.02em] text-balance text-[var(--r-ink)] sm:text-[1.35rem]`}>{p.name}</h3>
                  {p.description && <p className="mt-2.5 text-sm leading-[1.64] text-pretty text-[var(--r-body)] sm:text-[0.9375rem]">{p.description}</p>}
                </div>
                <div className="mt-5 space-y-4 pt-4">
                  {p.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {p.technologies.slice(0, 3).map((t) => (
                        <span key={t} className={`${TAG} !py-0.5 !text-[10px] !text-[var(--r-muted)]`}>
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                  {(p.url || p.github) && (
                    <div className="border-t border-[var(--r-line)] pt-3.5">
                      <ProjectLinks project={p} size="sm" />
                    </div>
                  )}
                </div>
              </article>
            </li>
          </BentoReveal>
        ))}
      </ul>
    </Chapter>
  )
}

function Stack({ groups, total, number }: { groups: Array<{ key: string; title: string; names: string[] }>; total: number; number: string }) {
  return (
    <Chapter id="skills" tone="canvas">
      <ChapterHeader number={number} title="Stack — Technology Ecosystem" />
      <div className="grid grid-cols-1 items-end gap-6 pt-10 pb-10 md:pt-12 md:pb-12 lg:grid-cols-12 lg:gap-8">
        <Reveal className="lg:col-span-7">
          <h2 id="skills-title" className={`${DISPLAY} text-[clamp(1.85rem,4cqi,3.1rem)] leading-[1.08] font-bold tracking-[-0.028em] text-balance text-[var(--r-ink)] uppercase`}>
            Technologies I&apos;ve <LimeHighlight delay={0.12}>worked with</LimeHighlight>
          </h2>
        </Reveal>
        <Reveal i={1} className="lg:col-span-5">
          <p className="max-w-[48ch] text-sm leading-relaxed text-[var(--r-body)] md:text-base lg:ml-auto">
            {total} {total === 1 ? 'technology' : 'technologies'} across {groups.length} {groups.length === 1 ? 'category' : 'categories'}.
          </p>
        </Reveal>
      </div>
      <ul className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5" aria-label="Technology categories">
        {groups.map((g, i) => (
          <BentoReveal key={g.key} delay={Math.min(i * 0.04, 0.2)} className="flex">
            <li className="flex w-full list-none">
              <article className={`${CARD} flex h-full w-full flex-col p-5 sm:p-6`}>
                <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--r-line)] pb-3.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className={`${MONO} shrink-0 text-xs font-semibold text-[var(--r-primary-text)]`}>{pad(i)}</span>
                    <h3 className={`${DISPLAY} truncate text-lg font-bold tracking-[-0.015em] text-[var(--r-ink)]`}>{g.title}</h3>
                  </div>
                  <span className={`${MONO} shrink-0 text-[10px] text-[var(--r-muted)]`}>{g.names.length}</span>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {g.names.map((n) => (
                    <li key={n} className="inline-flex max-w-full items-center gap-2 rounded-xl border border-[var(--r-line)] bg-[var(--r-canvas)] px-2.5 py-1.5 transition-colors hover:border-[var(--r-primary)]/45 hover:bg-[var(--r-surface)]">
                      <TechInitials name={n} />
                      <span className={`${MONO} min-w-0 text-xs [overflow-wrap:anywhere] text-[var(--r-ink)]`}>{n}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </li>
          </BentoReveal>
        ))}
      </ul>
    </Chapter>
  )
}

interface JourneyEntry {
  id: string
  tag: string
  period: string | null
  title: string
  subtitle: string | null
  details: string | null
  bullets: string[]
  branch: 'work' | 'academic' | 'credential'
  current: boolean
  link?: { href: string; label: string; certification: string }
  /** Deep-link id for the first entry of a kind (the chapter itself is #experience). */
  anchor?: string
}

function Journey({ id, entries, number }: { id: string; entries: JourneyEntry[]; number: string }) {
  return (
    <Chapter id={id} tone="surface">
      <ChapterHeader number={number} title="Journey — Timeline Log" />
      <div className="grid grid-cols-1 items-end gap-6 pt-12 pb-10 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <h2 id={`${id}-title`} className={`${DISPLAY} text-3xl leading-[1.06] font-bold tracking-[-0.025em] text-balance text-[var(--r-ink)] sm:text-4xl lg:text-5xl`}>
            The road, in <span className={`${SERIF} font-normal italic text-[var(--r-primary-text)]`}>checkpoints.</span>
          </h2>
        </Reveal>
        <Reveal i={1} className="lg:col-span-5">
          <p className="text-sm leading-relaxed text-[var(--r-body)] md:text-base">Work, study and credentials in a structured log view.</p>
        </Reveal>
      </div>
      <ol className="relative space-y-5 pl-7 sm:pl-10">
        <div aria-hidden="true" className="absolute top-3 bottom-3 left-2.5 w-[2px] bg-[var(--r-line)] sm:left-3.5" />
        {entries.map((e, i) => (
          <Reveal as="li" key={e.id} i={i} className="relative">
            {e.anchor && <span id={e.anchor} className="absolute -top-24" aria-hidden="true" />}
            <span
              aria-hidden="true"
              className={`absolute top-6 -left-[23px] h-3.5 w-3.5 rounded-full border-2 sm:-left-[31px] ${
                e.current ? 'border-[#12A064] bg-[#12A064] shadow-[0_0_0_4px_rgba(18,160,100,0.16)]' : e.branch === 'work' ? 'border-[var(--r-ink)] bg-[#D6F25B]' : 'border-[var(--r-primary)] bg-[var(--r-surface)]'
              }`}
            />
            <div className={`${CARD_R} border border-[var(--r-line)] bg-[var(--r-canvas)] p-5 transition-colors hover:border-[var(--r-primary)]/50 sm:p-6`}>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`${MONO} rounded-full border border-[var(--r-line)] bg-[var(--r-surface)] px-2.5 py-0.5 text-[10px] tracking-[0.12em] text-[var(--r-primary-text)] uppercase`}>{e.tag}</span>
                  <span className={`${MONO} text-[11px] text-[var(--r-muted)]`}>branch: {e.branch}</span>
                </div>
                {e.period && <span className={`${MONO} text-xs font-medium text-[var(--r-ink)]`}>{e.period}</span>}
              </div>
              <h3 className={`${DISPLAY} text-lg font-bold text-balance text-[var(--r-ink)] sm:text-xl`}>{e.title}</h3>
              {e.subtitle && <p className="mt-0.5 text-sm font-medium text-[var(--r-body)]">{e.subtitle}</p>}
              {e.details && <p className="mt-2 max-w-[70ch] text-sm leading-relaxed text-pretty text-[var(--r-muted)]">{e.details}</p>}
              {e.bullets.length > 0 && (
                <ul className="mt-2 max-w-[70ch] space-y-1 text-sm leading-relaxed text-[var(--r-muted)]">
                  {e.bullets.map((b, j) => (
                    <li key={j} className="grid grid-cols-[1.25rem_1fr]">
                      <span aria-hidden="true" className="text-[var(--r-primary-text)]">
                        –
                      </span>
                      <span className="min-w-0">{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {e.link && (
                <p className="mt-3 text-sm">
                  <TrackedLink href={e.link.href} event="social_click" meta={{ platform: 'CREDENTIAL', certification: e.link.certification }} className={`inline-flex items-center gap-1 font-medium text-[var(--r-primary-text)] hover:text-[var(--r-ink)] ${FOCUS}`}>
                    {e.link.label} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </TrackedLink>
                </p>
              )}
            </div>
          </Reveal>
        ))}
      </ol>
    </Chapter>
  )
}

function Response({ data, firstName, number, preview }: { data: PreparedPortfolio; firstName: string | null; number: string; preview: boolean }) {
  const email = data.contacts.find((c) => c.key === 'email')
  return (
    <Chapter id="contact" tone="canvas">
      <Reveal className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--r-line)] pb-8">
        <div className="flex items-center gap-3">
          <span className={`${MONO} rounded-full bg-[#12A064]/15 px-2.5 py-1 text-xs font-semibold text-[var(--r-live-text)]`}>{number}</span>
          <span className={`${MONO} text-xs uppercase tracking-[0.14em] text-[var(--r-muted)]`}>Response — Connection</span>
        </div>
      </Reveal>
      <div className="grid grid-cols-1 items-center gap-8 pt-12 lg:grid-cols-12 lg:gap-12">
        <Reveal className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-3 rounded-2xl border border-[#0E1330] bg-[#D6F25B] px-4 py-2">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#12A064]" />
            <span className={`${MONO} text-sm font-bold tracking-[0.06em] text-[#0E1330] sm:text-base`}>200 OK</span>
            <span className={`${MONO} text-xs text-[#0E1330]/75`}>REQUEST COMPLETE</span>
          </div>
          <h2 id="contact-title" className={`${DISPLAY} text-[clamp(3rem,6.5cqi,5.25rem)] leading-[0.98] font-bold tracking-[-0.03em] text-[var(--r-ink)]`}>
            Your turn.
          </h2>
          <p className="max-w-[50ch] text-base leading-relaxed text-pretty text-[var(--r-body)] md:text-lg">Open to conversations and new collaborations. Send a message and it goes straight to {firstName ? `${firstName}'s` : 'my'} inbox.</p>
          {email && (
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <ContactAnchor contact={email} className={BTN_PRIMARY}>
                <span>{firstName ? `Email ${firstName}` : 'Send an email'}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </ContactAnchor>
              <CopyEmail email={email.display} />
            </div>
          )}
        </Reveal>
        <Reveal i={1} className="space-y-5 lg:col-span-5">
          {data.contacts.length > 0 && (
            <ul className={`${CARD_R} divide-y divide-[var(--r-line)] overflow-hidden border border-[var(--r-line)] bg-[var(--r-surface)]`}>
              {data.contacts.map((c) => (
                <li key={c.key}>
                  <ContactAnchor contact={c} className={`group flex items-center justify-between gap-4 p-5 transition-colors hover:bg-[var(--r-canvas)] sm:p-6 ${FOCUS}`}>
                    <span className="min-w-0">
                      <span className={`${MONO} block text-[10px] tracking-[0.14em] text-[var(--r-muted)] uppercase`}>{c.label}</span>
                      <span className="mt-1 block text-base font-medium [overflow-wrap:anywhere] text-[var(--r-ink)] transition-colors group-hover:text-[var(--r-primary-text)]">{c.display}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--r-muted)] transition-colors group-hover:text-[var(--r-primary-text)]" aria-hidden="true" />
                  </ContactAnchor>
                </li>
              ))}
            </ul>
          )}
          <div className={`${CARD_R} border border-[var(--r-line)] bg-[var(--r-surface)] p-5 text-[var(--r-ink)] sm:p-6`}>
            <ContactForm mailto={email?.href} preview={preview} buttonClassName={`${MONO} rounded-full bg-[var(--r-primary)] px-6 py-3 text-sm font-medium text-[var(--r-on-primary)] transition-colors hover:bg-[var(--r-ink)] hover:text-[var(--r-canvas)] ${FOCUS}`} />
          </div>
        </Reveal>
      </div>
    </Chapter>
  )
}

/** `journey3d` adds sarathy.me's full-screen 3D journey (public/templates/journey-3d.js) over the same design. */
export default function RequestTemplate({ portfolio, preview = false, journey3d = false, live3d = false }: { portfolio: Portfolio; preview?: boolean; journey3d?: boolean; live3d?: boolean }) {
  const data = polishPortfolio(preparePortfolio(portfolio))
  const dark = portfolio.content.specification.theme.mode === 'dark'
  const p = dark ? PALETTE.dark : PALETTE.light
  const name = cleanTitle(data.name) || null
  const nameWords = (name ?? '').split(/\s+/).filter(Boolean)
  const firstName = nameWords[0] ?? null
  const handle = nameWords.length ? nameWords.join('.').toLowerCase().replace(/[^a-z0-9.]/g, '') : 'portfolio'
  const photo = data.heroImage ?? { src: PLACEHOLDER_AVATARS[0], alt: 'Placeholder portrait illustration' }
  const has = (id: string) => data.sections.includes(id as never)

  // Skills: real ones only; an uncategorised pile is split into cards of at most 12.
  const real = data.skillGroups.map((g) => ({ category: g.category ? cleanTitle(g.category) : null, names: g.names.filter(isRealSkill) })).filter((g) => g.names.length > 0)
  const allSkills = pickSkills(data.skills, 3).top.map((s) => s.name)
  const stackGroups: Array<{ key: string; title: string; names: string[] }> = []
  for (const g of real) {
    for (let i = 0; i < g.names.length; i += 12) stackGroups.push({ key: `${g.category ?? 'skills'}-${i}`, title: g.category ?? (g.names.length > 12 ? (i === 0 ? 'Core tools' : 'More tools') : 'Skills'), names: g.names.slice(i, i + 12) })
  }
  const skillTotal = stackGroups.reduce((n, g) => n + g.names.length, 0)
  const showStack = has('skills') && stackGroups.length > 0

  // Journey: work, study and credentials.
  const entries: JourneyEntry[] = []
  const now = (end: string | null) => !!end && /present|current|now/i.test(end)
  if (has('experience')) {
    data.experience.forEach((e, i) =>
      entries.push({ id: `w${i}`, tag: `WORK ${pad(i)}`, period: dateRange(e.startDate, e.endDate), title: e.role || e.company, subtitle: e.role ? joinText([e.company, e.location]) : e.location, details: e.description, bullets: e.achievements, branch: 'work', current: now(e.endDate) })
    )
  }
  if (has('education')) {
    data.education.forEach((e, i) => {
      const degree = joinText([e.degree, e.field], ' in ')
      entries.push({ id: `e${i}`, tag: `STUDY ${pad(i)}`, period: dateRange(e.startDate, e.endDate), title: degree ?? e.institution, subtitle: degree ? e.institution || null : null, details: null, bullets: [], branch: 'academic', current: false, })
    })
  }
  if (has('certifications')) {
    data.certifications.forEach((c, i) =>
      entries.push({
        id: `c${i}`,
        tag: `CREDENTIAL ${pad(i)}`,
        period: c.date,
        title: c.name,
        subtitle: c.issuer,
        details: null,
        bullets: [],
        branch: 'credential',
        current: false,
        link: c.credentialUrl ? { href: c.credentialUrl, label: 'View credential', certification: c.name } : undefined,
      })
    )
  }
  const showJourney = entries.length > 0
  // The chapter takes the id of its first kind of entry; the other kinds get deep-link anchors on their first entry.
  const KIND_ID = { work: 'experience', academic: 'education', credential: 'certifications' } as const
  const journeyId = entries.length ? KIND_ID[entries[0].branch] : 'experience'
  for (const kind of ['work', 'academic', 'credential'] as const) {
    const firstOfKind = entries.find((e) => e.branch === kind)
    if (firstOfKind) firstOfKind.anchor = KIND_ID[kind] === journeyId ? undefined : KIND_ID[kind]
  }

  // About: the summary plus facts taken from the real data. Nothing is invented.
  const facts: Fact[] = []
  if (data.summary) facts.push({ key: 'summary', heading: <span className={`${SERIF} font-normal italic`}>In brief</span>, body: data.summary, note: data.location ?? undefined })
  const job = data.experience[0]
  if (job && has('experience')) facts.push({ key: 'now', heading: job.endDate && !now(job.endDate) ? 'Most recent role' : 'Currently', body: joinText([job.role, job.company], ' at ') ?? '' })
  const edu = data.education[0]
  if (edu && has('education')) facts.push({ key: 'edu', heading: 'Education', body: joinText([joinText([edu.degree, edu.field], ' in '), edu.institution], ', ') ?? '' })
  if (allSkills.length && showStack) facts.push({ key: 'focus', heading: 'Focus', body: allSkills.join(', ') })
  if (data.projects.length && has('projects')) facts.push({ key: 'built', heading: 'Built', body: `${data.projects.length} ${data.projects.length === 1 ? 'project' : 'projects'}, including ${data.projects[0].name}.` })
  const shownFacts = facts.filter((f) => f.body).slice(0, 6)
  const showAbout = has('about') && shownFacts.length > 0
  const projects = data.projects.slice(0, 9)
  const showBuild = has('projects') && projects.length > 0
  const showResponse = has('contact') && data.contacts.length > 0

  // Chapters that exist, numbered in order.
  const present = [
    showAbout && CHAPTERS.about,
    showBuild && (journey3d ? { ...CHAPTERS.projects, label: 'My Works' } : CHAPTERS.projects),
    showStack && CHAPTERS.skills,
    showJourney && { id: journeyId, label: CHAPTERS.journey.label },
    showResponse && CHAPTERS.contact,
  ].filter(Boolean) as Array<{ id: string; label: string }>
  const chapters: Chapter[] = present.map((c, i) => ({ ...c, number: pad(i) }))
  const numberOf = (id: string) => chapters.find((c) => c.id === id)?.number ?? '00'
  const first = chapters[0]
  const last = chapters[chapters.length - 1]

  const headlineWords = (data.headline ?? '').trim()
  const longest = Math.max(...(nameWords.length ? nameWords : ['Portfolio']).map((w) => w.length), 1)
  const h1Size = `clamp(2.25rem, calc(46cqi / ${(longest * 0.52).toFixed(2)}), 6.25rem)`
  const lastWord = nameWords.length > 1 ? nameWords[nameWords.length - 1] : null
  const lead = nameWords.length > 1 ? nameWords.slice(0, -1).join(' ') : (nameWords[0] ?? 'Portfolio')
  const chips = allSkills.slice(0, 3).map((s) => s.toUpperCase())
  const ring = `${(name ?? 'PORTFOLIO').toUpperCase()} · THE REQUEST · `

  return (
    <div
      className={`${display.variable} ${serif.variable} min-h-screen bg-[var(--r-canvas)] text-[1rem] leading-[1.6] text-[var(--r-ink)] antialiased [font-family:var(--r-sans)] selection:bg-[#D6F25B] selection:text-[#0E1330]`}
      style={
        {
          '--r-canvas': `var(--portfolio-surface, ${p.canvas})`,
          '--r-surface': p.surface,
          '--r-line': p.line,
          '--r-ink': `var(--portfolio-ink, ${p.ink})`,
          '--r-body': p.body,
          '--r-muted': `var(--portfolio-muted, ${p.muted})`,
          '--r-primary': 'var(--portfolio-accent-fill, #3B3BFF)',
          '--r-on-primary': 'var(--portfolio-on-accent-fill, #FFFFFF)',
          // As text: lightened on dark so it keeps contrast on cards.
          '--r-primary-text': dark ? 'color-mix(in srgb, var(--portfolio-accent) 60%, #fff)' : 'var(--portfolio-accent, #3B3BFF)',
          '--r-live-text': p.liveText,
          '--form-error': p.error,
          '--r-display': 'var(--portfolio-font-heading, var(--font-request-display), ui-sans-serif, system-ui, sans-serif)',
          '--r-serif': 'var(--font-request-serif), Georgia, Cambria, serif',
          '--r-sans': 'var(--portfolio-font-body, var(--font-inter), ui-sans-serif, system-ui, sans-serif)',
          '--r-mono': 'var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, Menlo, monospace',
        } as React.CSSProperties
      }
    >
      <noscript>
        <style>{NO_SCRIPT_CSS}</style>
      </noscript>

      {/* The preview frame shares its page with the editor, so the 3D layer (which restyles the page) stays off there. */}
      {journey3d && (!preview || live3d) && (
        <Journey3D
          data-curiosity={showAbout ? 'about' : undefined}
          data-build={showBuild ? 'projects' : undefined}
          data-stack={showStack ? 'skills' : undefined}
          data-journey={showJourney ? journeyId : undefined}
          data-response={showResponse ? 'contact' : undefined}
          data-words={allSkills.join('|').toUpperCase()}
          data-initial={(firstName ?? 'P').charAt(0).toUpperCase()}
          data-handle={handle}
        />
      )}

      <RequestNav brand={handle} chapters={chapters} cta={showResponse ? { href: '#contact', label: 'Contact' } : null} />

      <main>
        {/* Hero */}
        <section id="hero" aria-labelledby="hero-title" className="relative scroll-mt-24 overflow-x-clip bg-[var(--r-canvas)] pt-24 pb-20 md:pt-32 md:pb-28">
          <div className={WRAP}>
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-7">
                {data.location && (
                  <HeroIn y={12} className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-[var(--r-line)] bg-[var(--r-surface)] px-3.5 py-1.5">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#12A064]" />
                    <span className={`${MONO} text-[11px] tracking-[0.1em] text-[var(--r-ink)] uppercase`}>{data.location}</span>
                  </HeroIn>
                )}
                <HeroIn y={18} delay={0.06}>
                  <h1 id="hero-title" className={`${DISPLAY} leading-[0.95] font-bold tracking-[-0.035em] text-[var(--r-ink)]`} style={{ fontSize: h1Size }}>
                    <span className="block">{lead}</span>
                    {lastWord && (
                      <span className="mt-1 block">
                        <HeroHighlight>{lastWord}</HeroHighlight>
                      </span>
                    )}
                  </h1>
                </HeroIn>
                {headlineWords && name && (
                  <HeroIn delay={0.14}>
                    <p className={`${SERIF} mt-4 text-[clamp(1.65rem,3.3cqi,2.65rem)] leading-[1.12] text-balance text-[var(--r-body)] italic`}>{headlineWords}</p>
                  </HeroIn>
                )}
                {data.bio && (
                  <HeroIn delay={0.2}>
                    <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-pretty text-[var(--r-body)] md:text-lg">{data.bio}</p>
                  </HeroIn>
                )}
                {(first || showBuild) && (
                  <HeroIn delay={0.26} className="mt-9 flex flex-wrap items-center gap-4">
                    {first && (
                      <ScrollLink to={first.id} arrow="down" className={BTN_PRIMARY}>
                        <span>Follow the journey</span>
                      </ScrollLink>
                    )}
                    {showBuild && (
                      <ScrollLink to="projects" arrow="up" className={BTN_LINE}>
                        <span>Selected work</span>
                      </ScrollLink>
                    )}
                  </HeroIn>
                )}
                <HeroIn y={0} delay={0.34} className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--r-line)] pt-6">
                  <span className={`${MONO} text-[11px] tracking-[0.1em] text-[var(--r-muted)] uppercase`}>GET /{handle}</span>
                  {first && last && first !== last && (
                    <span className={`${MONO} text-[11px] text-[var(--r-muted)]`}>
                      {first.number} {first.label} → {last.number} {last.label}
                    </span>
                  )}
                  {showBuild && (
                    <a href="#projects" className={`${MONO} text-[11px] text-[var(--r-primary-text)] hover:underline ${FOCUS}`}>
                      {projects.length} Documented {projects.length === 1 ? 'Entry' : 'Entries'} →
                    </a>
                  )}
                </HeroIn>
              </div>

              <div className="flex justify-center lg:col-span-5 lg:justify-end">
                <HeroIn y={18} className="relative mx-auto w-full max-w-[330px] px-4 py-6 sm:max-w-[360px] sm:px-6 lg:mx-0">
                  <div aria-hidden="true" className="absolute inset-x-8 inset-y-8 -rotate-6 rounded-[220px_220px_28px_28px] bg-[var(--r-primary)]" />
                  <div className="relative z-10 aspect-[4/5] w-full overflow-hidden rounded-[220px_220px_28px_28px] border-2 border-[var(--r-ink)] bg-[var(--r-surface)] shadow-[0_18px_45px_rgba(14,19,48,0.12)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.src} alt={photo.alt} width={720} height={900} className="h-full w-full origin-bottom scale-[1.12] object-cover object-bottom" />
                  </div>
                  {chips[0] && (
                    <Float seconds={3.6} className={`${MONO} absolute top-5 left-0 z-20 max-w-[60%] truncate rounded-full border border-[var(--r-line)] bg-[var(--r-surface)] px-3 py-1.5 text-[10px] font-medium tracking-[0.12em] text-[var(--r-ink)] shadow-[0_6px_18px_rgba(14,19,48,0.08)] sm:-left-3`}>
                      {chips[0]}
                    </Float>
                  )}
                  {chips[1] && (
                    <Float seconds={4.2} delay={0.6} amount={-6} className={`${MONO} absolute top-1/2 right-0 z-20 max-w-[60%] -translate-y-1/2 truncate rounded-full border border-[var(--r-line)] bg-[var(--r-surface)] px-3 py-1.5 text-[10px] font-medium tracking-[0.12em] text-[var(--r-primary-text)] shadow-[0_6px_18px_rgba(14,19,48,0.08)] sm:-right-4`}>
                      {chips[1]}
                    </Float>
                  )}
                  {chips[2] && (
                    <Float seconds={4} delay={1.1} amount={5} className={`${MONO} absolute bottom-14 left-0 z-20 max-w-[60%] truncate rounded-full border border-[var(--r-line)] bg-[var(--r-surface)] px-3 py-1.5 text-[10px] font-medium tracking-[0.12em] text-[var(--r-ink)] shadow-[0_6px_18px_rgba(14,19,48,0.08)] sm:-left-4`}>
                      {chips[2]}
                    </Float>
                  )}
                  <div className="absolute right-3 -bottom-1 z-20 rotate-[-3deg] rounded-lg border border-[#0E1330] bg-[#D6F25B] px-3 py-1.5 shadow-[0_6px_16px_rgba(14,19,48,0.1)] sm:right-0">
                    <span className={`${MONO} inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.1em] text-[#0E1330] uppercase`}>
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#12A064]" />
                      STATUS 200 OK
                    </span>
                  </div>
                  <div aria-hidden="true" className={`absolute -top-1 right-1 z-20 flex h-20 w-20 items-center justify-center rounded-full bg-[var(--r-ink)] text-[var(--r-canvas)] shadow-[0_8px_20px_rgba(14,19,48,0.18)] sm:-right-2`}>
                    <Ring text={ring} />
                    <span className={`${DISPLAY} absolute text-xl font-bold`}>{(firstName ?? 'P').charAt(0).toUpperCase()}</span>
                  </div>
                </HeroIn>
              </div>
            </div>
          </div>
        </section>

        {showAbout && <About journey={showJourney} headline={data.headline} facts={shownFacts} number={numberOf('about')} />}
        {showBuild && <Build title={journey3d ? 'My Works' : 'Build'} projects={projects} number={numberOf('projects')} />}
        {showStack && <Stack groups={stackGroups} total={skillTotal} number={numberOf('skills')} />}
        {showJourney && <Journey id={journeyId} entries={entries} number={numberOf(journeyId)} />}
        {showResponse && <Response data={data} firstName={firstName} number={numberOf('contact')} preview={preview} />}
      </main>

      <footer className="border-t border-[var(--r-line)] bg-[var(--r-surface)] text-[var(--r-ink)]">
        <div className={`${WRAP} pt-14 pb-28 md:pt-16`}>
          <div className="grid grid-cols-1 gap-10 border-b border-[var(--r-line)] pb-10 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-5">
              <a href="#hero" className={`${DISPLAY} inline-flex items-center gap-2 text-xl font-semibold tracking-[-0.02em] transition-colors hover:text-[var(--r-primary-text)] ${FOCUS}`}>
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#12A064]" />
                <span className="[overflow-wrap:anywhere]">{handle}</span>
              </a>
              {headlineWords && <p className={`${SERIF} max-w-[42ch] text-base text-[var(--r-ink)] italic`}>{headlineWords}</p>}
            </div>
            {chapters.length > 0 && (
              <div className="lg:col-span-3">
                <p className={`${LABEL} mb-4`}>Chapters</p>
                <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                  {chapters.map((c) => (
                    <li key={c.id}>
                      <a href={`#${c.id}`} className={`inline-flex items-center gap-2 text-sm text-[var(--r-body)] transition-colors hover:text-[var(--r-primary-text)] ${FOCUS}`}>
                        <span className={`${MONO} text-[11px] text-[var(--r-muted)]`}>{c.number}</span>
                        <span>{c.label}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {data.contacts.length > 0 && (
              <div className="lg:col-span-4">
                <p className={`${LABEL} mb-4`}>Connections</p>
                <ul className="space-y-2.5 text-sm">
                  {data.contacts.map((c) => (
                    <li key={c.key} className="min-w-0">
                      <ContactAnchor contact={c} className={`inline-flex items-center gap-1.5 text-[var(--r-body)] transition-colors hover:text-[var(--r-primary-text)] [overflow-wrap:anywhere] ${FOCUS}`}>
                        <span>{c.key === 'email' || c.key === 'phone' ? c.display : c.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </ContactAnchor>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="flex flex-col items-start justify-between gap-3 pt-6 sm:flex-row sm:items-center">
            <p className={`${MONO} text-xs text-[var(--r-muted)]`}>
              © {new Date().getFullYear()}
              {name && <> {name}</>}
              {data.location && <> · {data.location}</>}
            </p>
            {first && last && first !== last && (
              <p className={`${MONO} text-xs text-[var(--r-muted)]`}>
                THE REQUEST · {first.number} {first.label} → {last.number} {last.label}
              </p>
            )}
          </div>
        </div>
      </footer>

      <RequestProgress chapters={chapters} />
    </div>
  )
}
