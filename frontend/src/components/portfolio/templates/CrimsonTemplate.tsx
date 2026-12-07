import type React from 'react'
import { Caveat } from 'next/font/google'
import { ArrowUpRight, Globe, Mail, Phone } from 'lucide-react'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  NO_SCRIPT_CSS,
  PLACEHOLDER_AVATARS,
  SECTION_LABELS,
  dateRange,
  initials,
  joinText,
  placeholderCover,
  preparePortfolio,
  type ContactLink,
  type PortfolioImage,
  type PreparedPortfolio,
} from '../shared'
import { Github, Linkedin } from '../icons'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'
import { ContactForm, CountUp, GrowBar, Reveal, SectionNav } from '../motion'

// Crimson: a designer's portfolio. Split hero with a photo on an accent shape, bold uppercase type,
// an inverted stats block and a work grid with cover images.

const script = Caveat({ subsets: ['latin'], variable: '--font-crimson-script', display: 'swap', weight: ['600'] })

const PALETTE = {
  light: { bg: '#ffffff', alt: '#f4f4f5', card: '#ffffff', ink: '#17171a', muted: '#55555e', line: '#dcdce0', error: '#b42318' },
  dark: { bg: '#0f0f11', alt: '#151518', card: '#1c1c22', ink: '#f5f5f7', muted: '#a5a5b0', line: '#33333c', error: '#ffb4b4' },
}

const TITLES: Partial<Record<SectionId, string>> = { about: 'About Me', skills: 'What I Do', projects: 'Portfolio', contact: 'Contact' }
const NAV_LABELS: Partial<Record<SectionId, string>> = { skills: 'Services', projects: 'Portfolio', experience: 'Resume' }
const NAV_SECTIONS: SectionId[] = ['about', 'skills', 'experience', 'projects', 'contact']

const D = (rem: number) => `calc(${rem}rem*var(--portfolio-density,1))`
const WRAP = 'mx-auto w-full max-w-[1200px] px-4 @min-[40rem]:px-8'
const HEADING = '[font-family:var(--tpl-heading)] font-extrabold uppercase tracking-[-0.01em]'
const RADIUS = 'rounded-[var(--portfolio-radius,16px)]'
const CARD = `${RADIUS} min-w-0 border border-[var(--c-line)] bg-[var(--c-card)] p-6 motion-safe:transition-[transform,box-shadow] motion-safe:duration-200 motion-safe:hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(0,0,0,0.45)]`
const BTN = `${RADIUS} inline-flex items-center gap-2 px-6 py-3 text-[14px] font-bold uppercase tracking-[0.06em]`
const BTN_FILL = `${BTN} bg-[var(--portfolio-accent-fill)] text-[var(--portfolio-on-accent-fill)] hover:opacity-90`
const BTN_LINE = `${BTN} border-2 border-[var(--c-ink)] hover:bg-[var(--c-ink)] hover:text-[var(--c-bg)]`

function ContactIcon({ k }: { k: ContactLink['key'] }) {
  const cls = 'h-5 w-5'
  if (k === 'email') return <Mail className={cls} aria-hidden="true" />
  if (k === 'phone') return <Phone className={cls} aria-hidden="true" />
  if (k === 'github') return <Github className={cls} aria-hidden="true" />
  if (k === 'linkedin') return <Linkedin className={cls} aria-hidden="true" />
  return <Globe className={cls} aria-hidden="true" />
}

function Photo({ image, className }: { image: PortfolioImage; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- owner images live on S3 and placeholders are SVG; plain <img> needs no remotePatterns
  return <img src={image.src} alt={image.alt} loading="lazy" decoding="async" className={className} />
}

function Section({ id, alt, children }: { id: SectionId; alt?: boolean; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-16 py-[var(--c-gap)] ${alt ? 'bg-[var(--c-alt)]' : ''}`}>
      <div className={WRAP}>
        <Reveal className="mb-10 flex items-center gap-4">
          <span className="h-1 w-10 shrink-0 bg-[var(--portfolio-accent-fill)]" aria-hidden="true" />
          <h2 id={`${id}-title`} className={`${HEADING} text-[clamp(1.9rem,5cqi,3rem)] leading-none`}>
            {TITLES[id] ?? SECTION_LABELS[id]}
          </h2>
        </Reveal>
        {children}
      </div>
    </section>
  )
}

/** Bar length for a written skill level. Null when the resume gives no level, so no bar is invented. */
export function skillPercent(proficiency: string | null): number | null {
  if (!proficiency) return null
  const n = proficiency.match(/(\d{1,3})\s*%/)
  if (n) return Math.min(100, Number(n[1]))
  if (/expert|master/i.test(proficiency)) return 95
  if (/advanced|proficient|strong|fluent/i.test(proficiency)) return 85
  if (/intermediate|working|competent/i.test(proficiency)) return 65
  if (/beginner|basic|familiar|learning|novice/i.test(proficiency)) return 40
  return null
}

function Skills({ data }: { data: PreparedPortfolio }) {
  const level = new Map(data.skills.map((s) => [s.name, s.proficiency]))
  const groups = data.skillGroups.length
  return (
    // Columns never outnumber the groups, so one uncategorised list fills the row instead of a narrow card.
    <ul className={`grid gap-5 ${groups === 1 ? '' : groups === 2 ? '@min-[40rem]:grid-cols-2' : '@min-[40rem]:grid-cols-2 @min-[64rem]:grid-cols-3'}`}>
      {data.skillGroups.map((group, i) => {
        const rated = group.names.filter((n) => skillPercent(level.get(n) ?? null) !== null)
        const plain = group.names.filter((n) => !rated.includes(n))
        return (
          <Reveal as="li" i={i} key={group.category ?? 'skills'} className={CARD}>
            <h3 className={`${HEADING} mb-4 text-[16px] tracking-[0.04em]`}>{group.category ?? 'Skills'}</h3>
            {rated.length > 0 && (
              <ul className="space-y-3.5">
                {rated.map((n) => (
                  <li key={n}>
                    <p className="mb-1.5 flex justify-between gap-3 text-[14px] font-semibold">
                      <span>{n}</span>
                      <span className="text-[var(--c-muted)]">{level.get(n)}</span>
                    </p>
                    <span className="block h-2 overflow-hidden rounded-full bg-[var(--c-line)]">
                      <GrowBar percent={skillPercent(level.get(n) ?? null)!} className="block h-full rounded-full bg-[var(--portfolio-accent-fill)]" />
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {plain.length > 0 && (
              <ul className={`flex flex-wrap gap-2 ${rated.length ? 'mt-4' : ''}`}>
                {plain.map((n) => (
                  <li key={n} className="rounded-full border border-[var(--c-line)] px-3 py-1 text-[13px] font-semibold">
                    {n}
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        )
      })}
    </ul>
  )
}

/** Whole years since the earliest start date in the experience list; 0 when no year can be read. */
function yearsOfExperience(data: PreparedPortfolio): number {
  const years = data.experience.map((e) => Number(e.startDate?.match(/(19|20)\d{2}/)?.[0])).filter((y) => y > 0)
  return years.length ? Math.max(0, new Date().getFullYear() - Math.min(...years)) : 0
}

function About({ data, hasContact }: { data: PreparedPortfolio; hasContact: boolean }) {
  // Real counts from the resume only; a stat with nothing to count is left out.
  const stats = [
    { label: 'Years experience', n: yearsOfExperience(data) },
    { label: 'Projects', n: data.projects.length },
    { label: 'Companies', n: new Set(data.experience.map((e) => e.company).filter(Boolean)).size },
    { label: 'Skills', n: data.skills.length },
  ].filter((s) => s.n > 0)
  // No about photo: reuse the owner's hero photo before falling back to placeholder art of a different person.
  const image = data.aboutImage ?? data.heroImage ?? { src: PLACEHOLDER_AVATARS[1], alt: 'Placeholder portrait illustration' }
  return (
    <div className="grid items-start gap-10 @min-[64rem]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <Reveal>
        <Photo image={image} className={`${RADIUS} aspect-[4/5] w-full max-w-[420px] bg-[var(--c-alt)] object-cover`} />
      </Reveal>
      <div className="min-w-0">
        {data.name && (
          <Reveal as="p" className="mb-4 text-[clamp(1.2rem,2.6cqi,1.6rem)] leading-snug">
            I’m <strong className="font-extrabold">{data.name}</strong>
            {data.headline && <>, {data.headline}</>}
          </Reveal>
        )}
        <Reveal as="p" i={1} className="max-w-[65ch] text-[16px] leading-relaxed text-[var(--c-muted)]">
          {data.summary}
        </Reveal>
        {stats.length > 0 && (
          <Reveal i={2} className={`${RADIUS} mt-8 bg-[var(--c-ink)] p-6 text-[var(--c-bg)]`}>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-8 @min-[40rem]:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="mt-2 border-t-2 border-[var(--portfolio-accent-fill)] pt-2 text-[12px] font-bold uppercase tracking-[0.08em]">{s.label}</dt>
                  <dd className={`${HEADING} text-[clamp(2rem,5cqi,2.75rem)] leading-none tabular-nums`}>
                    <CountUp to={s.n} />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}
        {hasContact && (
          <Reveal i={3} className="mt-8">
            <a href="#contact" className={BTN_FILL}>
              Let’s talk
            </a>
          </Reveal>
        )}
      </div>
    </div>
  )
}

function Timeline({ rows }: { rows: Array<{ key: string; when: string | null; title: string; sub: string | null; body?: React.ReactNode }> }) {
  return (
    <ol className="grid gap-5 @min-[40rem]:grid-cols-2 @min-[64rem]:grid-cols-3">
      {rows.map((r, i) => (
        <Reveal as="li" i={i} key={r.key} className={CARD}>
          {r.when && (
            <p className="mb-3 inline-block rounded-sm bg-[var(--portfolio-accent-fill)] px-2 py-1 text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--portfolio-on-accent-fill)]">
              {r.when}
            </p>
          )}
          <h3 className="text-[17px] leading-snug font-extrabold">{r.title}</h3>
          {r.sub && <p className="mt-1 text-[14px] font-semibold text-[var(--c-muted)]">{r.sub}</p>}
          {r.body}
        </Reveal>
      ))}
    </ol>
  )
}

function Work({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="grid gap-6 @min-[40rem]:grid-cols-2 @min-[64rem]:grid-cols-3">
      {data.projects.map((p, i) => (
        <Reveal as="li" i={i} key={p.name} className={`${CARD} group flex flex-col overflow-hidden !p-0`}>
          <div className="aspect-[4/3] overflow-hidden bg-[var(--c-alt)]">
            <Photo
              image={p.image ?? { src: placeholderCover(i), alt: '' }}
              className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
            />
          </div>
          <div className="flex flex-1 flex-col p-5">
            {p.technologies.length > 0 && (
              <p className="mb-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[var(--c-muted)]">{p.technologies.slice(0, 3).join(' · ')}</p>
            )}
            <h3 className="text-[19px] leading-snug font-extrabold">{p.name}</h3>
            {p.description && <p className="mt-2 text-[15px] leading-relaxed text-[var(--c-muted)]">{p.description}</p>}
            {(p.url || p.github) && (
              <p className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-4 text-[14px] font-bold">
                <ProjectAnchor project={p} kind="url" className="inline-flex items-center gap-1 text-[var(--portfolio-accent)] underline underline-offset-4">
                  View project
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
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

export default function CrimsonTemplate({ portfolio, preview = false }: { portfolio: Portfolio; preview?: boolean }) {
  const data = preparePortfolio(portfolio)
  const p = portfolio.content.specification.theme.mode === 'dark' ? PALETTE.dark : PALETTE.light
  const has = (id: SectionId) => data.sections.includes(id)
  const socials = data.contacts.filter((c) => c.key !== 'phone' && c.key !== 'email')
  const heroImage = data.heroImage ?? { src: PLACEHOLDER_AVATARS[0], alt: 'Placeholder portrait illustration' }
  const [firstName, ...restName] = (data.name ?? '').split(/\s+/).filter(Boolean)
  const bio = data.summary && data.summary.length > 240 ? data.summary.slice(0, data.summary.lastIndexOf(' ', 237)) + '…' : data.summary

  const navItems = [
    { id: 'hero', label: 'Home' },
    ...data.sections.filter((id) => NAV_SECTIONS.includes(id)).map((id) => ({ id, label: NAV_LABELS[id] ?? SECTION_LABELS[id] })),
  ]

  const render: Partial<Record<SectionId, React.ReactNode>> = {
    about: <About data={data} hasContact={has('contact')} />,
    skills: <Skills data={data} />,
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
              {e.description && <p className="mt-3 text-[15px] leading-relaxed text-[var(--c-muted)]">{e.description}</p>}
              {e.achievements.length > 0 && (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] leading-relaxed marker:text-[var(--portfolio-accent)]">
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
            <p className="mt-3 text-[14px] font-bold">
              <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className="text-[var(--portfolio-accent)] underline underline-offset-4">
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
      className={`${script.variable} min-h-screen bg-[var(--c-bg)] text-[var(--c-ink)]`}
      style={
        {
          '--c-bg': `var(--portfolio-surface, ${p.bg})`,
          '--c-alt': `color-mix(in srgb, var(--portfolio-ink, ${p.ink}) 5%, var(--portfolio-surface, ${p.bg}))`,
          '--c-card': p.card,
          '--c-ink': `var(--portfolio-ink, ${p.ink})`,
          '--c-muted': `var(--portfolio-muted, ${p.muted})`,
          '--c-line': p.line,
          '--c-gap': D(5),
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
        <div className={`${WRAP} flex items-center gap-4 py-2.5`}>
          <a href="#hero" aria-label={data.name ? `${data.name}, back to top` : 'Back to top'} className={`${HEADING} ${RADIUS} flex h-10 min-w-10 shrink-0 items-center justify-center bg-[var(--portfolio-accent-fill)] px-2 text-[15px] text-[var(--portfolio-on-accent-fill)]`}>
            {initials(data.name)}
          </a>
          {navItems.length > 1 && (
            <nav aria-label="Sections" className="min-w-0 flex-1">
              <SectionNav
                items={navItems}
                className="flex gap-1 overflow-x-auto @min-[64rem]:justify-center"
                linkClassName="block rounded-full px-3 py-2 text-[13px] font-bold uppercase tracking-[0.06em] text-[var(--c-muted)] hover:text-[var(--c-ink)] aria-[current=location]:bg-[var(--c-ink)] aria-[current=location]:text-[var(--c-bg)]"
              />
            </nav>
          )}
          {has('contact') && (
            <a href="#contact" className={`${BTN_FILL} hidden shrink-0 !px-4 !py-2 !text-[13px] @min-[40rem]:inline-flex`}>
              Hire Me
            </a>
          )}
        </div>
      </header>

      <main>
        <section id="hero" aria-labelledby="hero-title" className="scroll-mt-16 overflow-hidden">
          <div className={`${WRAP} grid items-center gap-10 py-[var(--c-gap)] @min-[64rem]:grid-cols-2`}>
            <div className="min-w-0">
              <Reveal as="p" className={`${HEADING} text-[clamp(1.1rem,2.6cqi,1.5rem)] tracking-[0.04em]`}>
                Hi there!
              </Reveal>
              <Reveal as="h1" i={1} id="hero-title" className={`${HEADING} mt-2 text-[clamp(2.5rem,8.5cqi,5rem)] leading-[0.98] [overflow-wrap:anywhere]`}>
                {firstName ? (
                  <>
                    I’m <span className="text-[var(--portfolio-accent)]">{firstName}</span>
                    {restName.length > 0 && <> {restName.join(' ')}</>}
                  </>
                ) : (
                  (data.headline ?? 'Portfolio')
                )}
              </Reveal>
              {firstName && data.headline && (
                <Reveal as="p" i={2} className="mt-5 inline-block rounded-sm bg-[var(--portfolio-accent-fill)] px-3 py-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--portfolio-on-accent-fill)]">
                  {data.headline}
                </Reveal>
              )}
              {bio && (
                <Reveal as="p" i={3} className="mt-5 max-w-[52ch] text-[16px] leading-relaxed text-[var(--c-muted)]">
                  {bio}
                </Reveal>
              )}
              {(has('projects') || has('contact')) && (
                <Reveal i={4} className="mt-8 flex flex-wrap gap-3">
                  {has('projects') && (
                    <a href="#projects" className={BTN_FILL}>
                      View My Work
                    </a>
                  )}
                  {has('contact') && (
                    <a href="#contact" className={BTN_LINE}>
                      Hire Me
                    </a>
                  )}
                </Reveal>
              )}
              {socials.length > 0 && (
                <Reveal i={5} className="mt-8">
                  <ul className="flex flex-wrap gap-2.5">
                    {socials.map((c) => (
                      <li key={c.key}>
                        <ContactAnchor contact={c} aria-label={c.label} className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--c-line)] hover:border-[var(--c-ink)]">
                          <ContactIcon k={c.key} />
                        </ContactAnchor>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>

            <Reveal i={2} className="relative mx-auto w-full max-w-[460px] pb-6">
              <span className={`${RADIUS} absolute inset-x-6 top-10 bottom-0 rotate-3 bg-[var(--portfolio-accent-fill)]`} aria-hidden="true" />
              <Photo image={heroImage} className={`${RADIUS} relative aspect-[4/5] w-full bg-[var(--c-alt)] object-cover`} />
              {data.location && (
                <p className={`${RADIUS} absolute -bottom-1 left-0 max-w-[85%] -rotate-3 bg-[var(--c-card)] px-4 py-2 text-[26px] leading-tight text-[var(--c-ink)] shadow-[0_12px_30px_-16px_rgba(0,0,0,0.5)] [font-family:var(--font-crimson-script),cursive]`}>
                  Based in {data.location}
                </p>
              )}
            </Reveal>
          </div>
        </section>

        {data.sections.map((id, i) =>
          id === 'contact' ? (
            <section key={id} id={id} aria-labelledby="contact-title" className="scroll-mt-16 bg-[var(--portfolio-accent-fill)] py-[var(--c-gap)] text-[var(--portfolio-on-accent-fill)]">
              <div className={`${WRAP} grid items-start gap-10 @min-[64rem]:grid-cols-2`}>
                <Reveal>
                  <h2 id="contact-title" className={`${HEADING} text-[clamp(2rem,6cqi,3.5rem)] leading-[1.02]`}>
                    Got a project in mind?
                  </h2>
                  <p className="mt-4 max-w-[40ch] text-[17px] leading-relaxed">Tell me about it. I read every message and reply as soon as I can.</p>
                  <ul className="mt-8 space-y-3">
                    {data.contacts.map((c) => (
                      <li key={c.key} className="min-w-0">
                        <ContactAnchor contact={c} className="inline-flex max-w-full items-center gap-3 text-[16px] font-semibold underline-offset-4 hover:underline [overflow-wrap:anywhere]">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,currentColor_16%,transparent)]">
                            <ContactIcon k={c.key} />
                          </span>
                          {c.key === 'email' || c.key === 'phone' ? c.display : c.label}
                        </ContactAnchor>
                      </li>
                    ))}
                  </ul>
                </Reveal>
                <Reveal i={1} className={`${RADIUS} bg-[var(--c-card)] p-6 text-[var(--c-ink)] @min-[40rem]:p-8`}>
                  <ContactForm slug={portfolio.slug} preview={preview} buttonClassName={BTN_FILL} />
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

      <footer className="border-t border-[var(--c-line)] py-8">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-4 text-[14px] text-[var(--c-muted)]`}>
          <p>
            © {new Date().getFullYear()}
            {data.name && <> {data.name}</>}
          </p>
          <a href="#hero" className="font-bold uppercase tracking-[0.06em] text-[var(--c-ink)] underline-offset-4 hover:underline">
            Back to top
          </a>
        </div>
      </footer>
    </div>
  )
}
