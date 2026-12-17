import type React from 'react'
import { ArrowUpRight, Mail, MapPin, Phone, Globe } from 'lucide-react'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  NO_SCRIPT_CSS,
  PLACEHOLDER_AVATARS,
  cleanTitle,
  dateRange,
  initials,
  isRealSkill,
  joinText,
  placeholderCover,
  placeholderDarkCover,
  polishPortfolio,
  preparePortfolio,
  type ContactLink,
  type PreparedPortfolio,
} from '../shared'
import { Github, Linkedin } from '../icons'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'
import { ContactForm, CountUp, GrowBar, MobileMenu, Reveal, SectionNav } from '../motion'
import { skillPercent } from './CrimsonTemplate'

// Prestige: a high-end editorial portfolio. Warm near-black (or ivory) with a champagne-gold accent, a large serif
// name, hairline rules, a framed portrait, a real-numbers strip, alternating project showcases and a gold timeline.

const PALETTE = {
  dark: { bg: '#0B0B0D', alt: '#101013', card: '#151518', line: '#2A2A30', ink: '#F4F1EA', muted: '#A8A39A', error: '#ffb4b4' },
  light: { bg: '#F8F4EA', alt: '#F1ECDF', card: '#FFFFFF', line: '#DDD5C3', ink: '#17140F', muted: '#5E5748', error: '#b42318' },
}

const TITLES: Record<Exclude<SectionId, 'hero'>, string> = {
  about: 'Profile',
  projects: 'Selected work',
  skills: 'Expertise',
  experience: 'Experience',
  education: 'Education',
  certifications: 'Credentials',
  contact: 'Contact',
}
const NAV: Array<Exclude<SectionId, 'hero'>> = ['about', 'projects', 'skills', 'experience', 'contact']
const NAV_LABELS: Record<string, string> = { about: 'Profile', projects: 'Work', skills: 'Expertise', experience: 'Experience', contact: 'Contact' }

// Gold shimmer on the hairline under the hero name, and the fine grain over the page. Both stop under reduced motion.
const CSS = `
@keyframes prestige-shine { from { background-position: 200% 0; } to { background-position: -200% 0; } }
[data-template="prestige"] .pr-shine { background-size: 200% 100%; animation: prestige-shine 7s linear infinite; }
[data-template="prestige"] .pr-grain { background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.5'/></svg>"); }
@media (prefers-reduced-motion: reduce) { [data-template="prestige"] .pr-shine { animation: none; } }
`

const D = (rem: number) => `calc(${rem}rem*var(--portfolio-density,1))`
const WRAP = 'mx-auto w-full max-w-[1240px] px-5 @min-[40rem]:px-8 @min-[64rem]:px-12'
const SERIF = '[font-family:var(--tpl-heading)]'
// One scale: fluid display type, 17px reading text, 15px secondary, 12px tracked labels.
const H2 = `${SERIF} text-[clamp(2rem,4.2cqi,3.25rem)] leading-[1.1] font-normal tracking-[-0.015em] text-balance`
const H3 = `${SERIF} text-[1.375rem] leading-[1.25] font-medium text-balance`
const BODY = 'max-w-[62ch] text-[1.0625rem] leading-[1.75] text-pretty text-[var(--p-muted)]'
const SMALL = 'text-[0.9375rem] leading-[1.6] text-[var(--p-muted)]'
const LABEL = 'text-[0.75rem] leading-none font-medium uppercase tracking-[0.22em]'
const RADIUS = 'rounded-[var(--portfolio-radius,6px)]'
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--p-gold)]'
const GOLD_FILL = '[background:linear-gradient(135deg,var(--portfolio-accent-fill),color-mix(in_srgb,var(--portfolio-accent-fill)_62%,#fff))]'
const BTN = `${RADIUS} inline-flex min-h-[48px] items-center gap-2 px-7 py-3 text-[0.9375rem] font-medium tracking-[0.02em] whitespace-nowrap ${FOCUS}`
const BTN_GOLD = `${BTN} ${GOLD_FILL} text-[var(--portfolio-on-accent-fill)] hover:brightness-110 motion-safe:transition-[filter]`
const BTN_LINE = `${BTN} border border-[var(--p-line)] text-[var(--p-ink)] hover:border-[var(--p-gold)] hover:text-[var(--p-gold)] motion-safe:transition-colors`
const CARD = `${RADIUS} min-w-0 border border-[var(--p-line)] bg-[var(--p-card)]`
const LINK = `inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-[var(--p-gold)] underline decoration-[color-mix(in_srgb,var(--p-gold)_40%,transparent)] underline-offset-[6px] hover:decoration-[var(--p-gold)] ${FOCUS}`
const pad = (i: number) => String(i + 1).padStart(2, '0')

function ContactIcon({ k }: { k: ContactLink['key'] }) {
  const cls = 'h-[18px] w-[18px]'
  if (k === 'email') return <Mail className={cls} aria-hidden="true" />
  if (k === 'phone') return <Phone className={cls} aria-hidden="true" />
  if (k === 'github') return <Github className={cls} aria-hidden="true" />
  if (k === 'linkedin') return <Linkedin className={cls} aria-hidden="true" />
  return <Globe className={cls} aria-hidden="true" />
}

function Section({ id, index, alt, children }: { id: Exclude<SectionId, 'hero'>; index: number; alt?: boolean; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-20 border-t border-[var(--p-line)] ${alt ? 'bg-[var(--p-alt)]' : ''}`} style={{ paddingBlock: D(6) }}>
      <div className={WRAP}>
        <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 id={`${id}-title`} className={H2}>
            {TITLES[id]}
          </h2>
          <span className={`${LABEL} text-[var(--p-gold)] tabular-nums`} aria-hidden="true">
            {pad(index)}
          </span>
        </Reveal>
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

export default function PrestigeTemplate({ portfolio, preview = false }: { portfolio: Portfolio; preview?: boolean }) {
  const data = polishPortfolio(preparePortfolio(portfolio))
  const dark = portfolio.content.specification.theme.mode === 'dark'
  const p = dark ? PALETTE.dark : PALETTE.light
  const name = cleanTitle(data.name) || null
  const words = (name ?? '').split(/\s+/).filter(Boolean)
  const title = name ?? data.headline ?? 'Portfolio'
  const email = data.contacts.find((c) => c.key === 'email')
  const photo = data.heroImage ?? { src: PLACEHOLDER_AVATARS[0], alt: 'Placeholder portrait illustration' }
  const role = data.experience[0]?.role || null

  // Real skills only. A flat pile is split into cards of 12; rated skills carry a thin level bar.
  const level = new Map(data.skills.map((s) => [s.name, s.proficiency]))
  const groups: Array<{ key: string; title: string; names: string[] }> = []
  for (const g of data.skillGroups) {
    const names = g.names.filter(isRealSkill)
    const label = g.category ? cleanTitle(g.category) : null
    for (let i = 0; i < names.length; i += 12) groups.push({ key: `${label ?? 'skills'}-${i}`, title: label ?? (names.length > 12 ? (i === 0 ? 'Core tools' : 'More tools') : 'Skills'), names: names.slice(i, i + 12) })
  }
  const skillCount = groups.reduce((n, g) => n + g.names.length, 0)
  const sections = data.sections.filter((id) => id !== 'skills' || skillCount > 0) as Array<Exclude<SectionId, 'hero'>>
  const has = (id: Exclude<SectionId, 'hero'>) => sections.includes(id)
  const navItems = [{ id: 'hero', label: 'Home' }, ...NAV.filter(has).map((id) => ({ id, label: NAV_LABELS[id] }))]

  // Numbers come from the resume only; zero means no number is shown.
  const stats = [
    { label: 'Years of experience', n: yearsOfExperience(data) },
    { label: 'Projects', n: data.projects.length },
    { label: 'Skills', n: skillCount },
    { label: 'Credentials', n: data.certifications.length },
  ].filter((s) => s.n > 0)

  const longest = Math.max(...(words.length ? words : [title]).map((w) => w.length), 1)
  const h1Size = `clamp(2.5rem, calc(50cqi / ${(longest * 0.5).toFixed(2)}), 7rem)`
  const lead = words.length > 1 ? words.slice(0, -1).join(' ') : title
  const tail = words.length > 1 ? words[words.length - 1] : null
  const cover = (i: number) => (dark ? placeholderDarkCover(i) : placeholderCover(i))
  const facts = [
    { k: 'Based in', v: data.location },
    { k: 'Currently', v: data.experience[0] ? joinText([data.experience[0].role, data.experience[0].company], ' at ') : null },
    { k: 'Studied', v: data.education[0] ? joinText([joinText([data.education[0].degree, data.education[0].field], ' in '), data.education[0].institution], ', ') : null },
    { k: 'Focus', v: skillCount ? groups[0].names.slice(0, 4).join(', ') : null },
  ].filter((f): f is { k: string; v: string } => !!f.v)

  return (
    <div
      className="min-h-screen bg-[var(--p-bg)] text-[1.0625rem] leading-[1.7] text-[var(--p-ink)] hyphens-manual [font-synthesis-weight:none]"
      style={
        {
          '--p-bg': `var(--portfolio-surface, ${p.bg})`,
          '--p-alt': `color-mix(in srgb, var(--portfolio-ink, ${p.ink}) 3%, var(--portfolio-surface, ${p.bg}))`,
          '--p-card': dark ? `color-mix(in srgb, var(--portfolio-ink, ${p.ink}) 5%, var(--portfolio-surface, ${p.bg}))` : p.card,
          '--p-line': p.line,
          '--p-ink': `var(--portfolio-ink, ${p.ink})`,
          '--p-muted': `var(--portfolio-muted, ${p.muted})`,
          '--p-gold': 'var(--portfolio-accent)',
          '--form-error': p.error,
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-fraunces), Georgia, serif)',
          fontFamily: 'var(--portfolio-font-body, var(--font-inter), ui-sans-serif, system-ui, sans-serif)',
        } as React.CSSProperties
      }
    >
      <noscript>
        <style>{NO_SCRIPT_CSS}</style>
      </noscript>
      <style>{CSS}</style>

      <header className="sticky top-0 z-30 border-b border-[var(--p-line)] bg-[color-mix(in_srgb,var(--p-bg)_86%,transparent)] backdrop-blur-md">
        <div className={`${WRAP} flex items-center gap-6 py-3.5`}>
          <a href="#hero" aria-label={name ? `${name}, back to top` : 'Back to top'} className={`flex min-w-0 items-center gap-3 ${FOCUS}`}>
            <span aria-hidden="true" className={`${SERIF} flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--p-gold)] text-[0.9375rem] text-[var(--p-gold)]`}>
              {initials(name)}
            </span>
            <span className={`${SERIF} hidden truncate text-[1.0625rem] @min-[40rem]:block`}>{name ?? 'Portfolio'}</span>
          </a>
          {navItems.length > 1 && (
            <nav aria-label="Sections" className="ml-auto hidden @min-[56rem]:block">
              <SectionNav
                items={navItems}
                className="flex gap-1"
                linkClassName={`block px-3 py-2 text-[0.875rem] tracking-[0.04em] whitespace-nowrap text-[var(--p-muted)] hover:text-[var(--p-ink)] aria-[current=location]:text-[var(--p-gold)] aria-[current=location]:shadow-[inset_0_-1px_0_var(--p-gold)] ${FOCUS}`}
              />
            </nav>
          )}
          {has('contact') && (
            <a href="#contact" className={`${BTN_LINE} ml-auto !min-h-[40px] !px-5 !py-2 !text-[0.875rem] @min-[56rem]:ml-0`}>
              Get in touch
            </a>
          )}
          {navItems.length > 1 && (
            <MobileMenu
              items={navItems}
              className={`@min-[56rem]:hidden ${has('contact') ? '' : 'ml-auto'}`}
              buttonClassName={`${RADIUS} flex h-10 w-10 items-center justify-center border border-[var(--p-line)] ${FOCUS}`}
              panelClassName={`${RADIUS} absolute inset-x-5 top-full mt-2 border border-[var(--p-line)] bg-[var(--p-card)] p-2 shadow-[0_24px_60px_-24px_#000]`}
              linkClassName="block rounded-md px-3 py-3 text-[0.9375rem] hover:bg-[var(--p-alt)] hover:text-[var(--p-gold)]"
            />
          )}
        </div>
      </header>

      <main>
        <section id="hero" aria-labelledby="hero-title" className="relative overflow-hidden scroll-mt-20" style={{ paddingBlock: `${D(5)} ${D(6)}` }}>
          <div aria-hidden="true" className="pointer-events-none absolute -top-40 -right-40 h-[44rem] w-[44rem] rounded-full opacity-60 blur-3xl [background:radial-gradient(circle,color-mix(in_srgb,var(--p-gold)_28%,transparent),transparent_65%)]" />
          <div aria-hidden="true" className="pr-grain pointer-events-none absolute inset-0 opacity-[0.05] mix-blend-overlay" />
          <div className={`${WRAP} relative grid items-center gap-14 @min-[64rem]:grid-cols-12 @min-[64rem]:gap-10`}>
            <div className="@min-[64rem]:col-span-7">
              <Reveal>
                {(data.location || role) && (
                  <p className={`${LABEL} flex items-center gap-4 text-[var(--p-gold)]`}>
                    <span aria-hidden="true" className="h-px w-10 bg-[var(--p-gold)]" />
                    {joinText([role, data.location], '  ·  ')}
                  </p>
                )}
                <h1 id="hero-title" className={`${SERIF} mt-6 leading-[0.98] font-normal tracking-[-0.03em] text-balance`} style={{ fontSize: h1Size }}>
                  <span className="block">{lead}</span>
                  {tail && <span className="block bg-clip-text font-light text-transparent italic [background-image:linear-gradient(100deg,var(--p-gold),color-mix(in_srgb,var(--p-gold)_55%,var(--p-ink)))]">{tail}</span>}
                </h1>
                <span aria-hidden="true" className={`pr-shine mt-7 block h-px w-48 [background-image:linear-gradient(90deg,transparent,var(--p-gold),transparent)]`} />
              </Reveal>
              {data.name && data.headline && (
                <Reveal i={1}>
                  <p className={`${SERIF} mt-7 max-w-[30ch] text-[clamp(1.375rem,2.6cqi,2rem)] leading-[1.3] font-light text-balance italic`}>{data.headline}</p>
                </Reveal>
              )}
              {data.bio && (
                <Reveal i={2}>
                  <p className={`${BODY} mt-5`}>{data.bio}</p>
                </Reveal>
              )}
              <Reveal i={3} className="mt-9 flex flex-wrap items-center gap-4">
                {has('projects') && (
                  <a href="#projects" className={BTN_GOLD}>
                    View selected work
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                {has('contact') && (
                  <a href="#contact" className={BTN_LINE}>
                    Contact
                  </a>
                )}
              </Reveal>
              {stats.length > 0 && (
                <Reveal i={4}>
                  <dl className="mt-12 grid max-w-[34rem] grid-cols-2 gap-y-6 border-t border-[var(--p-line)] pt-8 @min-[40rem]:grid-cols-4">
                    {stats.map((s) => (
                      <div key={s.label} className="flex flex-col-reverse gap-1.5 border-[var(--p-line)] @min-[40rem]:border-l @min-[40rem]:pl-5 first:border-l-0 first:pl-0">
                        <dt className="text-[0.8125rem] leading-[1.3] text-[var(--p-muted)]">{s.label}</dt>
                        <dd className={`${SERIF} text-[2.25rem] leading-none text-[var(--p-gold)] tabular-nums`}>
                          <CountUp to={s.n} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Reveal>
              )}
            </div>

            <Reveal i={2} className="mx-auto w-full max-w-[22rem] @min-[64rem]:col-span-5 @min-[64rem]:max-w-none @min-[64rem]:justify-self-end">
              <div className="relative @min-[64rem]:ml-auto @min-[64rem]:max-w-[26rem]">
                <span aria-hidden="true" className={`${RADIUS} absolute -inset-3 translate-x-4 translate-y-4 border border-[var(--p-gold)]/50`} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.src} alt={photo.alt} width={800} height={1000} className={`${RADIUS} relative aspect-[4/5] w-full border border-[var(--p-line)] bg-[var(--p-card)] object-cover`} />
                {(data.location || role) && (
                  <div className={`${RADIUS} absolute bottom-4 left-4 flex max-w-[80%] items-center gap-2.5 border border-[var(--p-line)] bg-[color-mix(in_srgb,var(--p-bg)_82%,transparent)] px-3.5 py-2.5 backdrop-blur-md`}>
                    <MapPin className="h-4 w-4 shrink-0 text-[var(--p-gold)]" aria-hidden="true" />
                    <span className="min-w-0 truncate text-[0.8125rem]">{data.location ?? role}</span>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {sections.map((id) => {
          const index = sections.indexOf(id)
          const alt = index % 2 === 1
          if (id === 'about') {
            return (
              <Section key={id} id={id} index={index} alt={alt}>
                <div className="grid gap-12 @min-[64rem]:grid-cols-12 @min-[64rem]:gap-16">
                  {data.headline && (
                    <Reveal className="@min-[64rem]:col-span-5">
                      <blockquote className={`${SERIF} border-l border-[var(--p-gold)] pl-6 text-[clamp(1.5rem,2.8cqi,2.25rem)] leading-[1.25] font-light text-balance italic`}>{data.headline}</blockquote>
                    </Reveal>
                  )}
                  <Reveal i={1} className={`space-y-8 ${data.headline ? '@min-[64rem]:col-span-7' : '@min-[64rem]:col-span-9'}`}>
                    <p className={BODY}>{data.summary}</p>
                    {data.aboutImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={data.aboutImage.src} alt={data.aboutImage.alt} loading="lazy" width={1200} height={750} className={`${RADIUS} aspect-[16/10] w-full max-w-[34rem] border border-[var(--p-line)] object-cover`} />
                    )}
                    {facts.length > 0 && (
                      <dl className="grid gap-x-8 gap-y-5 border-t border-[var(--p-line)] pt-8 @min-[40rem]:grid-cols-2">
                        {facts.map((f) => (
                          <div key={f.k}>
                            <dt className={`${LABEL} text-[var(--p-gold)]`}>{f.k}</dt>
                            <dd className="mt-2 text-[1rem] leading-[1.5]">{f.v}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </Reveal>
                </div>
              </Section>
            )
          }
          if (id === 'projects') {
            return (
              <Section key={id} id={id} index={index} alt={alt}>
                <ol className="space-y-20 @min-[64rem]:space-y-28">
                  {data.projects.slice(0, 8).map((pr, i) => (
                    <Reveal as="li" key={pr.name} className="grid items-center gap-8 @min-[64rem]:grid-cols-12 @min-[64rem]:gap-14">
                      <div className={`group relative @min-[64rem]:col-span-7 ${i % 2 ? '@min-[64rem]:order-2' : ''}`}>
                        <div className={`${RADIUS} overflow-hidden border border-[var(--p-line)] bg-[var(--p-card)]`}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={pr.image?.src ?? cover(i)}
                            alt={pr.image?.alt ?? ''}
                            loading="lazy"
                            width={1200}
                            height={750}
                            className="aspect-[16/10] w-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.03]"
                          />
                        </div>
                        <span aria-hidden="true" className={`${LABEL} absolute -top-3 ${i % 2 ? 'right-6' : 'left-6'} bg-[var(--p-bg)] px-3 py-1 text-[var(--p-gold)] tabular-nums`}>
                          {pad(i)}
                        </span>
                      </div>
                      <div className="@min-[64rem]:col-span-5">
                        {pr.featured && <p className={`${LABEL} mb-4 text-[var(--p-gold)]`}>Featured</p>}
                        <h3 className={`${SERIF} text-[clamp(1.75rem,3.2cqi,2.5rem)] leading-[1.12] font-normal tracking-[-0.01em] text-balance [overflow-wrap:anywhere]`}>{pr.name}</h3>
                        {pr.description && <p className={`${BODY} mt-4`}>{pr.description}</p>}
                        {pr.technologies.length > 0 && (
                          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
                            {pr.technologies.slice(0, 8).map((t) => (
                              <li key={t} className="rounded-full border border-[var(--p-line)] px-3.5 py-1.5 text-[0.8125rem] leading-none text-[var(--p-muted)]">
                                {t}
                              </li>
                            ))}
                          </ul>
                        )}
                        {(pr.url || pr.github) && (
                          <p className="mt-7 flex flex-wrap gap-x-7 gap-y-3">
                            <ProjectAnchor project={pr} kind="url" className={LINK}>
                              Live project <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            </ProjectAnchor>
                            <ProjectAnchor project={pr} kind="github" className={LINK}>
                              Source code <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            </ProjectAnchor>
                          </p>
                        )}
                      </div>
                    </Reveal>
                  ))}
                </ol>
              </Section>
            )
          }
          if (id === 'skills') {
            return (
              <Section key={id} id={id} index={index} alt={alt}>
                <ul className="grid gap-5 @min-[48rem]:grid-cols-2 @min-[64rem]:grid-cols-3">
                  {groups.map((g, gi) => (
                    <Reveal as="li" key={g.key} i={gi} className={`${CARD} p-7`}>
                      <div className="mb-6 flex items-baseline justify-between gap-3 border-b border-[var(--p-line)] pb-4">
                        <h3 className={H3}>{g.title}</h3>
                        <span className={`${LABEL} text-[var(--p-muted)] tabular-nums`}>{g.names.length}</span>
                      </div>
                      <ul className="space-y-3.5">
                        {g.names.map((n) => {
                          const pct = skillPercent(level.get(n) ?? null)
                          return (
                            <li key={n}>
                              <div className="flex items-center justify-between gap-3 text-[0.9375rem] leading-[1.4]">
                                <span className="flex min-w-0 items-center gap-3">
                                  <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--p-gold)]" />
                                  <span className="min-w-0 [overflow-wrap:anywhere]">{n}</span>
                                </span>
                                {pct !== null && <span className="text-[0.8125rem] text-[var(--p-muted)] tabular-nums">{level.get(n)}</span>}
                              </div>
                              {pct !== null && (
                                <div className="mt-2 h-px bg-[var(--p-line)]">
                                  <GrowBar percent={pct} className="block h-px [background:var(--p-gold)]" />
                                </div>
                              )}
                            </li>
                          )
                        })}
                      </ul>
                    </Reveal>
                  ))}
                </ul>
              </Section>
            )
          }
          if (id === 'experience') {
            return (
              <Section key={id} id={id} index={index} alt={alt}>
                <ol className="relative space-y-12 border-l border-[var(--p-line)] pl-8 @min-[48rem]:pl-12">
                  {data.experience.map((e, i) => (
                    <Reveal as="li" key={i} i={i} className="relative">
                      <span aria-hidden="true" className="absolute top-2 -left-[calc(2rem+4.5px)] h-2 w-2 rotate-45 bg-[var(--p-gold)] @min-[48rem]:-left-[calc(3rem+4.5px)]" />
                      <div className="grid gap-x-10 gap-y-3 @min-[64rem]:grid-cols-[13rem_1fr]">
                        <p className={`${LABEL} pt-2 text-[var(--p-gold)] tabular-nums`}>{dateRange(e.startDate, e.endDate)}</p>
                        <div className="min-w-0">
                          <h3 className={`${SERIF} text-[1.625rem] leading-[1.2] font-normal text-balance`}>{e.role || e.company}</h3>
                          {joinText([e.role ? e.company : null, e.location], '  ·  ') && <p className={`${SMALL} mt-1 italic`}>{joinText([e.role ? e.company : null, e.location], '  ·  ')}</p>}
                          {e.description && <p className={`${BODY} mt-4`}>{e.description}</p>}
                          {e.achievements.length > 0 && (
                            <ul className={`${BODY} mt-4 space-y-2`}>
                              {e.achievements.map((a, j) => (
                                <li key={j} className="grid grid-cols-[1.25rem_1fr]">
                                  <span aria-hidden="true" className="mt-[0.7em] h-1 w-1 rotate-45 bg-[var(--p-gold)]" />
                                  <span className="min-w-0">{a}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </ol>
              </Section>
            )
          }
          if (id === 'education') {
            return (
              <Section key={id} id={id} index={index} alt={alt}>
                <ul className="grid gap-5 @min-[48rem]:grid-cols-2">
                  {data.education.map((e, i) => {
                    const degree = joinText([e.degree, e.field], ' in ')
                    return (
                      <Reveal as="li" key={i} i={i} className={`${CARD} p-7`}>
                        <p className={`${LABEL} text-[var(--p-gold)] tabular-nums`}>{dateRange(e.startDate, e.endDate)}</p>
                        <h3 className={`${H3} mt-4`}>{degree ?? e.institution}</h3>
                        {degree && e.institution && <p className={`${SMALL} mt-1.5 italic`}>{e.institution}</p>}
                      </Reveal>
                    )
                  })}
                </ul>
              </Section>
            )
          }
          if (id === 'certifications') {
            return (
              <Section key={id} id={id} index={index} alt={alt}>
                <ul className="grid gap-5 @min-[48rem]:grid-cols-2">
                  {data.certifications.map((c, i) => (
                    <Reveal as="li" key={i} i={i} className={`${CARD} flex flex-col justify-between gap-5 p-7`}>
                      <div>
                        <p className={`${LABEL} text-[var(--p-gold)] tabular-nums`}>{c.date}</p>
                        <h3 className={`${H3} mt-4`}>{c.name}</h3>
                        {c.issuer && <p className={`${SMALL} mt-1.5 italic`}>{c.issuer}</p>}
                      </div>
                      {c.credentialUrl && (
                        <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className={LINK}>
                          View credential <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </TrackedLink>
                      )}
                    </Reveal>
                  ))}
                </ul>
              </Section>
            )
          }
          // contact
          return (
            <section key={id} id="contact" aria-labelledby="contact-title" className="scroll-mt-20 border-t border-[var(--p-line)]" style={{ paddingBlock: D(7) }}>
              <div className={`${WRAP} grid gap-14 @min-[64rem]:grid-cols-12 @min-[64rem]:gap-16`}>
                <Reveal className="@min-[64rem]:col-span-6">
                  <p className={`${LABEL} text-[var(--p-gold)]`}>{pad(index)} — Contact</p>
                  <h2 id="contact-title" className={`${SERIF} mt-5 text-[clamp(2.5rem,6cqi,4.5rem)] leading-[1.02] font-normal tracking-[-0.02em] text-balance`}>
                    Let&apos;s start a <span className="font-light italic text-[var(--p-gold)]">conversation.</span>
                  </h2>
                  <p className={`${BODY} mt-6`}>Have a role, a project or an idea in mind? Send a message and it goes straight to {name ? `${words[0]}'s` : 'my'} inbox.</p>
                  {email && (
                    <ContactAnchor contact={email} className={`${SERIF} mt-8 block text-[clamp(1.25rem,2.6cqi,1.875rem)] leading-[1.25] text-[var(--p-ink)] underline decoration-[var(--p-gold)] decoration-1 underline-offset-[10px] [overflow-wrap:anywhere] hover:text-[var(--p-gold)] ${FOCUS}`}>
                      {email.display}
                    </ContactAnchor>
                  )}
                  <ul className="mt-9 space-y-4 border-t border-[var(--p-line)] pt-8">
                    {data.contacts
                      .filter((c) => c !== email)
                      .map((c) => (
                        <li key={c.key} className="min-w-0">
                          <ContactAnchor contact={c} className={`inline-flex max-w-full items-center gap-3 text-[1rem] hover:text-[var(--p-gold)] [overflow-wrap:anywhere] ${FOCUS}`}>
                            <span className="shrink-0 text-[var(--p-gold)]">
                              <ContactIcon k={c.key} />
                            </span>
                            {c.key === 'phone' ? c.display : c.label}
                          </ContactAnchor>
                        </li>
                      ))}
                  </ul>
                </Reveal>
                <Reveal i={1} className={`${CARD} p-7 @min-[40rem]:p-9 @min-[64rem]:col-span-6`}>
                  <ContactForm mailto={email?.href} preview={preview} buttonClassName={`${BTN_GOLD} !min-h-[44px]`} />
                </Reveal>
              </div>
            </section>
          )
        })}
      </main>

      <footer className="border-t border-[var(--p-line)] py-9">
        <div className={`${WRAP} flex flex-wrap items-center justify-between gap-4 text-[0.875rem] text-[var(--p-muted)]`}>
          <p>
            © {new Date().getFullYear()}
            {name && <> {name}</>}
          </p>
          <a href="#hero" className={`hover:text-[var(--p-gold)] ${FOCUS}`}>
            Back to top ↑
          </a>
        </div>
      </footer>
    </div>
  )
}
