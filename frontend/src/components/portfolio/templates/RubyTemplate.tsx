import type React from 'react'
import { ArrowDown, ArrowRight, Award, Globe, Mail, Phone } from 'lucide-react'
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

// Ruby: a soft, light designer portfolio. Photo on a slanted accent shape, skill cards with progress bars,
// an about block with stats, project cards and a dark call-to-action banner above the contact form.

const PALETTE = {
  light: { bg: '#ffffff', alt: '#f6f6f8', card: '#ffffff', ink: '#14151a', muted: '#5b5d68', line: '#e7e7ec', banner: '#0c0d12', error: '#b42318' },
  dark: { bg: '#0e0f13', alt: '#14151b', card: '#1a1b22', ink: '#f5f5f7', muted: '#a8aab6', line: '#2c2d37', banner: '#1a1b22', error: '#ffb4b4' },
}

const NAV_SECTIONS: SectionId[] = ['about', 'skills', 'projects', 'contact']
const NAV_LABELS: Partial<Record<SectionId, string>> = { about: 'About', skills: 'Skills', projects: 'Portfolio', contact: 'Contact' }
type Extra = 'experience' | 'education' | 'certifications'
const EXTRA: Record<Extra, [eyebrow: string, title: string]> = {
  experience: ['My journey', 'Work Experience'],
  education: ['My studies', 'Education'],
  certifications: ['My credentials', 'Certifications'],
}

const D = (rem: number) => `calc(${rem}rem*var(--portfolio-density,1))`
const WRAP = 'mx-auto w-full max-w-[1180px] px-4 @min-[40rem]:px-8'
const HEADING = '[font-family:var(--tpl-heading)] text-balance'
const H1 = `${HEADING} text-[clamp(2.25rem,5cqi,3.5rem)] leading-[1.1] font-bold tracking-[-0.02em]`
const H2 = `${HEADING} text-[clamp(1.75rem,3.5cqi,2.25rem)] leading-[1.2] font-bold tracking-[-0.02em]`
const H3 = `${HEADING} text-[1.0625rem] leading-[1.3] font-semibold`
const EYEBROW = 'text-[0.75rem] leading-none font-semibold uppercase tracking-[0.12em] text-[var(--portfolio-accent)]'
const BODY = 'max-w-[58ch] text-[1rem] leading-[1.7] text-pretty text-[var(--c-muted)]'
const SMALL = 'text-[0.9375rem] leading-[1.6] text-pretty text-[var(--c-muted)]'
const UI = 'text-[0.875rem]'
const RADIUS = 'rounded-[var(--portfolio-radius,16px)]'
const CARD = `${RADIUS} min-w-0 border border-[var(--c-line)] bg-[var(--c-card)] shadow-[0_10px_30px_-22px_rgba(16,24,40,0.35)]`
const LIFT = 'motion-safe:transition-[transform,box-shadow] motion-safe:duration-200 motion-safe:hover:-translate-y-1 hover:shadow-[0_22px_44px_-24px_rgba(16,24,40,0.45)]'
const BTN = `inline-flex items-center gap-2 rounded-full px-5 py-3 ${UI} font-semibold whitespace-nowrap`
const BTN_FILL = `${BTN} bg-[var(--portfolio-accent-fill)] text-[var(--portfolio-on-accent-fill)] hover:opacity-90`
const BTN_LINE = `${BTN} border border-[var(--c-line)] bg-[var(--c-card)] hover:border-[var(--portfolio-accent)] hover:text-[var(--portfolio-accent)]`
const BTN_GHOST = `${BTN} border border-[var(--portfolio-accent)] text-[var(--portfolio-accent)] hover:bg-[var(--portfolio-accent-fill)] hover:text-[var(--portfolio-on-accent-fill)]`
const SOCIAL = 'flex h-10 w-10 items-center justify-center rounded-full hover:bg-[var(--c-alt)] hover:text-[var(--portfolio-accent)]'
// Up to four cards a row; a short last row is centred.
const GRID = 'flex flex-wrap justify-center gap-5'
const CELL = 'w-full @min-[40rem]:w-[calc(50%-0.625rem)] @min-[64rem]:w-[calc((100%-3.75rem)/4)]'
const CELL_3 = 'w-full @min-[40rem]:w-[calc(50%-0.625rem)] @min-[64rem]:w-[calc((100%-2.5rem)/3)]'

function ContactIcon({ k }: { k: ContactLink['key'] }) {
  const cls = 'h-[18px] w-[18px]'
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

function Socials({ links }: { links: ContactLink[] }) {
  return (
    <ul className="flex flex-wrap gap-1">
      {links.map((c) => (
        <li key={c.key}>
          <ContactAnchor contact={c} aria-label={c.label} className={SOCIAL}>
            <ContactIcon k={c.key} />
          </ContactAnchor>
        </li>
      ))}
    </ul>
  )
}

function Heading({ id, eyebrow, title, center }: { id: string; eyebrow: string; title: React.ReactNode; center?: boolean }) {
  return (
    <div className={center ? 'text-center' : ''}>
      <p className={`${EYEBROW} mb-3`}>{eyebrow}</p>
      <h2 id={`${id}-title`} className={H2}>
        {title}
      </h2>
    </div>
  )
}

/** Whole years since the earliest start date in the experience list; 0 when no year can be read. */
function yearsOfExperience(data: PolishedPortfolio): number {
  const years = data.experience.map((e) => Number(e.startDate?.match(/(19|20)\d{2}/)?.[0])).filter((y) => y > 0)
  return years.length ? Math.max(0, new Date().getFullYear() - Math.min(...years)) : 0
}

type Skill = PolishedPortfolio['skills'][number]

function SkillCards({ skills }: { skills: Skill[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 @min-[64rem]:grid-cols-4">
      {skills.map((s, i) => {
        const percent = skillPercent(s.proficiency)
        return (
          <Reveal as="li" i={i} key={s.name} className={`${CARD} ${LIFT} flex flex-col p-4`}>
            <TechBadge name={s.name} size="h-10 w-10 text-[14px] !rounded-xl" />
            <p className={`${UI} mt-4 leading-snug font-semibold [overflow-wrap:anywhere]`}>{s.name}</p>
            {s.category && <p className="mt-0.5 text-[0.8125rem] text-[var(--c-muted)]">{s.category}</p>}
            {percent !== null && (
              <p className="mt-auto flex items-center gap-3 pt-4 text-[0.8125rem] text-[var(--c-muted)] tabular-nums">
                <span className="block h-1 flex-1 overflow-hidden rounded-full bg-[var(--c-line)]">
                  <GrowBar percent={percent} className="block h-full rounded-full bg-[var(--portfolio-accent-fill)]" />
                </span>
                {s.proficiency}
              </p>
            )}
          </Reveal>
        )
      })}
    </ul>
  )
}

function Timeline({ rows }: { rows: Array<{ key: string; when: string | null; title: string; sub: string | null; body?: React.ReactNode }> }) {
  return (
    <ol className={`${GRID} mt-10`}>
      {rows.map((r, i) => (
        <Reveal as="li" i={i} key={r.key} className={`${CARD} ${LIFT} ${CELL_3} p-6`}>
          {r.when && <p className={`${EYEBROW} mb-3`}>{r.when}</p>}
          <h3 className={H3}>{r.title}</h3>
          {r.sub && <p className={`${UI} mt-1 text-[var(--c-muted)]`}>{r.sub}</p>}
          {r.body}
        </Reveal>
      ))}
    </ol>
  )
}

export default function RubyTemplate({ portfolio, preview = false }: { portfolio: Portfolio; preview?: boolean }) {
  const data = polishPortfolio(preparePortfolio(portfolio))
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
  const [firstName, ...restName] = (data.name ?? '').split(/\s+/).filter(Boolean)
  const years = yearsOfExperience(data)
  // Real counts from the resume only; a stat with nothing to count is left out.
  const stats = [
    { label: 'Years Experience', n: years },
    { label: 'Projects Completed', n: data.projects.length },
    { label: 'Skills', n: top.length + rest.length },
  ].filter((s) => s.n > 0)
  const navItems = [{ id: 'hero', label: 'Home' }, ...NAV_SECTIONS.filter(has).map((id) => ({ id, label: NAV_LABELS[id]! }))]
  const navLink = `block px-3 py-2 ${UI} whitespace-nowrap text-[var(--c-muted)] hover:text-[var(--c-ink)] aria-[current=location]:font-semibold aria-[current=location]:text-[var(--portfolio-accent)] aria-[current=location]:shadow-[inset_0_-2px_0_var(--portfolio-accent)]`
  const Brand = (
    <a href="#hero" aria-label={data.name ? `${data.name}, back to top` : 'Back to top'} className="flex min-w-0 items-center gap-3">
      <span className={`${HEADING} flex h-10 min-w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--portfolio-accent-fill)] px-2 text-[0.9375rem] leading-none font-bold text-[var(--portfolio-on-accent-fill)]`} aria-hidden="true">
        {initials(data.name)}
      </span>
      {data.name && (
        <span className="hidden min-w-0 @min-[30rem]:block">
          <span className={`${HEADING} block truncate text-[0.9375rem] leading-tight font-semibold`}>{data.name}</span>
          {data.headline && <span className="block truncate text-[0.8125rem] leading-tight text-[var(--c-muted)]">{data.headline}</span>}
        </span>
      )}
    </a>
  )

  const extra: Record<Extra, React.ReactNode> = {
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
                <ul className="mt-3 list-disc space-y-1 pl-5 text-[0.9375rem] leading-[1.6] marker:text-[var(--portfolio-accent)]">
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
            <p className={`${UI} mt-3 font-semibold`}>
              <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className="text-[var(--portfolio-accent)] underline underline-offset-4">
                View credential
              </TrackedLink>
            </p>
          ) : null,
        }))}
      />
    ),
  }

  const blocks: Record<Exclude<SectionId, 'hero'>, (alt: boolean) => React.ReactNode> = {
    skills: (alt) => (
      <section key="skills" id="skills" aria-labelledby="skills-title" className={`scroll-mt-20 py-[var(--c-gap)] ${alt ? 'bg-[var(--c-alt)]' : ''}`}>
        <div className={`${WRAP} grid items-center gap-10 @min-[64rem]:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]`}>
          <Reveal>
            <Heading id="skills" eyebrow="My skills" title="Skills that bring ideas to life" />
            <p className={`${BODY} mt-4`}>The tools and strengths I rely on most in my work.</p>
            {has('projects') && (
              <a href="#projects" className={`${BTN_GHOST} mt-6`}>
                See them in my work
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </Reveal>
          <div className="min-w-0">
            <SkillCards skills={top} />
            {rest.length > 0 && (
              // Native disclosure: works with the keyboard and without JavaScript.
              <details className="group mt-5">
                <summary className={`${BTN_LINE} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
                  <span className="group-open:hidden">Show all skills ({rest.length} more)</span>
                  <span className="hidden group-open:inline">Show fewer skills</span>
                </summary>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {rest.map((s) => (
                    <li key={s.name} className={`${UI} rounded-full border border-[var(--c-line)] bg-[var(--c-card)] px-3 py-1.5 font-medium`}>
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
    about: (alt) => (
      <section key="about" id="about" aria-labelledby="about-title" className={`scroll-mt-20 overflow-hidden py-[var(--c-gap)] ${alt ? 'bg-[var(--c-alt)]' : ''}`}>
        <div className={`${WRAP} grid items-center gap-12 @min-[64rem]:grid-cols-2`}>
          <Reveal className="relative mx-auto w-full max-w-[440px] pb-6 pl-4">
            <span className="absolute top-10 right-0 bottom-2 w-3/5 -skew-x-6 rounded-[2.5rem] bg-[var(--portfolio-accent-fill)]" aria-hidden="true" />
            <Photo image={aboutImage} className="relative aspect-[5/4] w-[92%] rounded-[2.5rem_1rem_2.5rem_1rem] bg-[var(--c-alt)] object-cover" />
            {years > 0 && (
              <p className={`${CARD} absolute bottom-0 left-0 flex items-center gap-3 py-3 pr-5 pl-3`}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--portfolio-accent-fill)] text-[var(--portfolio-on-accent-fill)]" aria-hidden="true">
                  <Award className="h-5 w-5" />
                </span>
                <span>
                  <strong className={`${HEADING} block text-[1.25rem] leading-none font-bold tabular-nums`}>{years}+</strong>
                  <span className="text-[0.8125rem] text-[var(--c-muted)]">Years of Experience</span>
                </span>
              </p>
            )}
          </Reveal>
          <div className="min-w-0">
            <Reveal>
              <Heading id="about" eyebrow="About me" title={data.name ? <>I’m {data.name}</> : 'A little about me'} />
              {data.headline && <p className={`${HEADING} mt-1 text-[clamp(1.25rem,2.6cqi,1.625rem)] leading-[1.25]`}>{data.headline}</p>}
              <p className={`${BODY} mt-5`}>{data.summary}</p>
            </Reveal>
            {stats.length > 0 && (
              <Reveal i={1}>
                <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-6">
                  {stats.map((s) => (
                    <div key={s.label} className="flex flex-col-reverse">
                      <dt className={`${UI} mt-1 text-[var(--c-muted)]`}>{s.label}</dt>
                      <dd className={`${HEADING} text-[1.75rem] leading-none font-bold tracking-[-0.02em] tabular-nums`}>
                        <CountUp to={s.n} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}
            {has('contact') && (
              <Reveal i={2} className="mt-8">
                <a href="#contact" className={BTN_FILL}>
                  Let’s Work Together
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Reveal>
            )}
          </div>
        </div>
      </section>
    ),
    projects: (alt) => (
      <section key="projects" id="projects" aria-labelledby="projects-title" className={`scroll-mt-20 py-[var(--c-gap)] ${alt ? 'bg-[var(--c-alt)]' : ''}`}>
        <div className={WRAP}>
          <Reveal>
            <Heading id="projects" eyebrow="My portfolio" title="Featured Projects" />
            <p className={`${BODY} mt-4`}>A selection of my recent work.</p>
          </Reveal>
          <ul className={`${GRID} mt-10`}>
            {data.projects.map((pr, i) => (
              <Reveal as="li" i={i} key={pr.name} className={`${CARD} ${LIFT} ${CELL} group flex flex-col overflow-hidden`}>
                <div className="aspect-[4/3] overflow-hidden bg-[var(--c-alt)]">
                  <Photo image={pr.image ?? { src: placeholderCover(i), alt: '' }} className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className={H3}>{pr.name}</h3>
                  {pr.technologies.length > 0 && <p className="mt-1 text-[0.8125rem] text-[var(--c-muted)]">{pr.technologies.slice(0, 3).join(' · ')}</p>}
                  {pr.description && <p className={`${SMALL} mt-2 line-clamp-3`}>{cardText(pr.description)}</p>}
                  {(pr.url || pr.github) && (
                    <p className={`${UI} mt-auto flex flex-wrap gap-x-4 gap-y-2 pt-4 font-semibold text-[var(--portfolio-accent)]`}>
                      <ProjectAnchor project={pr} kind="url" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                        View project
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
    contact: () => (
      <section key="contact" id="contact" aria-labelledby="contact-title" className="scroll-mt-20 py-[var(--c-gap)]">
        <div className={WRAP}>
          {/* The banner keeps its own dark surface in both modes, so its text colours are fixed. */}
          <Reveal className={`${RADIUS} relative overflow-hidden bg-[var(--c-banner)] px-6 py-10 text-white @min-[40rem]:px-12`}>
            <span className="absolute -top-16 -left-10 h-48 w-48 rounded-full bg-[var(--portfolio-accent-fill)] opacity-80 blur-2xl" aria-hidden="true" />
            <span className="absolute -right-12 -bottom-20 h-56 w-56 rounded-full bg-[var(--portfolio-accent-fill)] opacity-80 blur-2xl" aria-hidden="true" />
            <div className="relative flex flex-wrap items-center justify-between gap-6 @min-[64rem]:px-10">
              <div className="min-w-0">
                <p className="mb-3 text-[0.75rem] leading-none font-semibold uppercase tracking-[0.12em] text-white/80">Let’s talk</p>
                <h2 id="contact-title" className={H2}>
                  Got a Project in Mind?
                </h2>
                <p className="mt-3 max-w-[46ch] text-[1rem] leading-[1.7] text-pretty text-white/85">I’m always open to new opportunities and collaborations. Send me a message and let’s create something together.</p>
              </div>
              <a href="#contact-form" className={BTN_FILL}>
                Contact Me
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          <div className="mt-10 grid items-start gap-10 @min-[64rem]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            {(direct.length > 0 || socials.length > 0) && (
              <Reveal>
                <h3 className={`${HEADING} text-[1.25rem] leading-[1.3] font-semibold`}>Reach me directly</h3>
                {direct.length > 0 && (
                  <ul className="mt-5 space-y-3">
                    {direct.map((c) => (
                      <li key={c.key} className="min-w-0">
                        <ContactAnchor contact={c} className="inline-flex max-w-full items-center gap-3 text-[0.9375rem] underline-offset-4 hover:underline [overflow-wrap:anywhere]">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--c-alt)] text-[var(--portfolio-accent)]">
                            <ContactIcon k={c.key} />
                          </span>
                          {c.display}
                        </ContactAnchor>
                      </li>
                    ))}
                  </ul>
                )}
                {socials.length > 0 && (
                  <div className="mt-5">
                    <Socials links={socials} />
                  </div>
                )}
              </Reveal>
            )}
            <Reveal i={1} id="contact-form" className={`${CARD} scroll-mt-24 p-6 @min-[40rem]:p-8 ${direct.length || socials.length ? '' : '@min-[64rem]:col-span-2'}`}>
              <ContactForm mailto={data.contacts.find((c) => c.key === 'email')?.href} preview={preview} buttonClassName={BTN_FILL} />
            </Reveal>
          </div>
        </div>
      </section>
    ),
    ...(Object.fromEntries(
      (Object.keys(EXTRA) as Extra[]).map((id) => [
        id,
        (alt: boolean) => (
          <section key={id} id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-20 py-[var(--c-gap)] ${alt ? 'bg-[var(--c-alt)]' : ''}`}>
            <div className={WRAP}>
              <Reveal>
                <Heading id={id} eyebrow={EXTRA[id][0]} title={EXTRA[id][1]} center />
              </Reveal>
              {extra[id]}
            </div>
          </section>
        ),
      ])
    ) as Record<Extra, (alt: boolean) => React.ReactNode>),
  }

  return (
    <div
      // font-synthesis-weight: a single-weight font (DM Serif Display) stays crisp instead of being smeared into fake bold.
      className={`${scriptFont.variable} min-h-screen bg-[var(--c-bg)] text-[1rem] leading-[1.7] text-[var(--c-ink)] hyphens-manual [font-synthesis-weight:none]`}
      style={
        {
          '--c-bg': `var(--portfolio-surface, ${p.bg})`,
          '--c-alt': `color-mix(in srgb, var(--portfolio-ink, ${p.ink}) 4%, var(--portfolio-surface, ${p.bg}))`,
          '--c-card': `var(--portfolio-surface, ${p.card})`,
          '--c-ink': `var(--portfolio-ink, ${p.ink})`,
          '--c-muted': `var(--portfolio-muted, ${p.muted})`,
          '--c-line': p.line,
          '--c-banner': p.banner,
          '--c-gap': D(4.5),
          '--form-error': p.error,
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-plus-jakarta), ui-sans-serif, sans-serif)',
          fontFamily: 'var(--portfolio-font-body, var(--font-plus-jakarta), ui-sans-serif, sans-serif)',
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
            <nav aria-label="Sections" className="mx-auto hidden @min-[52rem]:block">
              <SectionNav items={navItems} className="flex gap-1" linkClassName={navLink} />
            </nav>
          )}
          {has('contact') && (
            <a href="#contact" className={`${BTN_FILL} ml-auto shrink-0 !px-4 !py-2.5 @min-[52rem]:ml-0`}>
              Hire Me
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          {navItems.length > 1 && (
            <MobileMenu
              items={navItems}
              className={`@min-[52rem]:hidden ${has('contact') ? '' : 'ml-auto'}`}
              buttonClassName="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--c-line)]"
              panelClassName={`${RADIUS} absolute inset-x-4 top-full mt-2 border border-[var(--c-line)] bg-[var(--c-card)] p-2 shadow-[0_24px_60px_-24px_rgba(16,24,40,0.5)]`}
              linkClassName="block rounded-md px-3 py-3 text-[0.9375rem] font-medium hover:bg-[var(--c-alt)]"
            />
          )}
        </div>
      </header>

      <main>
        <section id="hero" aria-labelledby="hero-title" className="scroll-mt-20 overflow-hidden bg-[var(--c-alt)]">
          <div className={`${WRAP} grid items-center gap-10 py-[var(--c-gap)] @min-[64rem]:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]`}>
            <div className="min-w-0">
              {firstName && (
                <Reveal as="p" className="text-[0.75rem] leading-none font-semibold uppercase tracking-[0.2em] text-[var(--c-ink)]">
                  Hello, I’m
                </Reveal>
              )}
              <Reveal as="h1" i={1} id="hero-title" className={`${H1} mt-4`}>
                {firstName ? (
                  <>
                    {firstName}
                    {restName.length > 0 && <span className="text-[var(--portfolio-accent)]"> {restName.join(' ')}</span>}
                  </>
                ) : (
                  (data.headline ?? 'Portfolio')
                )}
              </Reveal>
              {firstName && data.headline && (
                <Reveal as="p" i={2} className={`${HEADING} mt-2 text-[clamp(1.375rem,3.4cqi,2.125rem)] leading-[1.2]`}>
                  {data.headline}
                </Reveal>
              )}
              {data.bio && (
                <Reveal as="p" i={3} className={`${BODY} mt-5 !max-w-[50ch]`}>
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
                      Hire Me
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </Reveal>
              )}
              {socials.length > 0 && (
                <Reveal i={5} className="mt-6 -ml-2.5">
                  <Socials links={socials} />
                </Reveal>
              )}
            </div>

            <Reveal i={2} className="relative mx-auto w-full max-w-[460px]">
              <span className="absolute inset-y-8 right-0 w-3/5 -skew-x-6 rounded-[2.5rem] bg-[var(--portfolio-accent-fill)]" aria-hidden="true" />
              <Photo image={heroImage} lazy={false} className="relative mx-auto aspect-[4/5] w-[80%] rounded-[1.75rem] bg-[var(--c-card)] object-cover shadow-[0_30px_60px_-30px_rgba(16,24,40,0.55)]" />
              {data.location && (
                <p className={`${CARD} absolute -bottom-3 left-0 max-w-[80%] -rotate-3 px-4 py-2 text-[1.5rem] leading-tight [font-family:var(--font-script),cursive]`}>{`Based in ${data.location}`}</p>
              )}
            </Reveal>
          </div>
          {sections.length > 0 && (
            <p className={`${WRAP} hidden justify-end pb-6 @min-[64rem]:flex`}>
              <a href={`#${sections[0]}`} className="inline-flex items-center gap-2 text-[0.8125rem] text-[var(--c-muted)] hover:text-[var(--c-ink)]">
                Scroll down
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </p>
          )}
        </section>

        {sections.map((id, i) => (id === 'hero' ? null : blocks[id](i % 2 === 1)))}
      </main>

      <footer className="border-t border-[var(--c-line)]">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-6`}>
          {Brand}
          {socials.length > 0 && <Socials links={socials} />}
        </div>
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-4 border-t border-[var(--c-line)] py-5 ${UI} text-[var(--c-muted)]`}>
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
