import type React from 'react'
import { FolderGit2, GitBranch } from 'lucide-react'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  NO_SCRIPT_CSS,
  dateRange,
  cleanTitle,
  isRealSkill,
  joinText,
  polishPortfolio,
  preparePortfolio,
  type PreparedPortfolio,
} from '../shared'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'
import { ContactForm, Reveal, SectionNav } from '../motion'
import { Typed } from './terminal-client'

// Terminal: an editor window. Title bar, tabs that are the navigation, code-styled skills, a git-log career,
// repo-card projects and a status bar. Mono for chrome and code, sans for paragraphs, all on a character grid.

const FILES: Record<SectionId, string> = {
  hero: 'about.md',
  about: 'about.md',
  skills: 'skills.json',
  experience: 'git.log',
  projects: 'projects/',
  education: 'education.tsv',
  certifications: 'certs.txt',
  contact: 'contact.sh',
}
const SR_LABELS: Record<SectionId, string> = {
  hero: 'About',
  about: 'About',
  skills: 'Skills',
  experience: 'Experience',
  projects: 'Projects',
  education: 'Education',
  certifications: 'Certifications',
  contact: 'Contact',
}

const PALETTE = {
  dark: {
    bg: '#0D1014',
    bar: '#151920',
    card: '#13171D',
    line: '#262C36',
    ink: '#E7E9ED',
    muted: '#9CA3AF',
    str: '#86EFAC',
    grid: 'rgba(255,255,255,0.032)',
    shadow: '0 32px 80px -32px rgba(0,0,0,0.78), 0 0 0 1px rgba(255,255,255,0.03) inset',
    error: '#ffb4b4',
  },
  light: {
    bg: '#F7F8FA',
    bar: '#ECEFF4',
    card: '#FFFFFF',
    line: '#D4D9E2',
    ink: '#15181E',
    muted: '#525965',
    str: '#15803D',
    grid: 'rgba(15,23,42,0.042)',
    shadow: '0 24px 64px -24px rgba(15,23,42,0.14)',
    error: '#b42318',
  },
}

const D = (rem: number) => `calc(${rem}rem*var(--portfolio-density,1))`
const PAD = 'px-4 @min-[40rem]:px-8'
const MONO = '[font-family:var(--t-mono)]'
const SANS = '[font-family:var(--t-sans)]'
// One scale: 14px code and chrome, 16px reading text, 17px/clamp headings. Paragraphs stop at 62ch.
const CODE = `${MONO} text-[0.875rem] leading-[1.75]`
const BODY = `${SANS} max-w-[62ch] text-[1rem] leading-[1.7] text-pretty text-[var(--t-muted)]`
const H2 = `${MONO} mb-7 flex items-center gap-4 text-[0.875rem] leading-none font-semibold text-balance`
const H3 = `${MONO} text-[1.0625rem] leading-[1.4] font-semibold text-balance`
const RADIUS = 'rounded-[var(--portfolio-radius,8px)]'
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--portfolio-accent)]'
const LINK = `underline decoration-[var(--portfolio-accent)] decoration-1 underline-offset-4 transition-colors hover:text-[var(--portfolio-accent)] ${FOCUS}`
const OPEN_BTN = `${CODE} ${RADIUS} inline-flex items-center gap-1.5 border border-[var(--t-line)] bg-[var(--t-card)] px-3 py-1 whitespace-nowrap transition-colors hover:border-[var(--portfolio-accent)] hover:bg-[color-mix(in_srgb,var(--portfolio-accent)_8%,var(--t-card))] hover:text-[var(--portfolio-accent)] ${FOCUS}`
const TAG = `${MONO} rounded border border-[var(--t-line)] bg-[var(--t-bg)] px-2 py-0.5 text-[0.8125rem] leading-[1.5] text-[var(--t-muted)]`
const SHOW = 12

function Prompt({ cmd, className = '' }: { cmd: string; className?: string }) {
  return (
    <p className={`${CODE} text-[var(--t-muted)] ${className}`}>
      <span className="text-[var(--portfolio-accent)]" aria-hidden="true">
        ${' '}
      </span>
      {cmd}
    </p>
  )
}

function Section({ id, children }: { id: Exclude<SectionId, 'hero' | 'about'>; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-24 border-t border-[var(--t-line)] ${PAD}`} style={{ paddingBlock: D(4) }}>
      <h2 id={`${id}-title`} className={H2}>
        <span aria-hidden="true" className="shrink-0">
          <span className="text-[var(--portfolio-accent)]">~/</span>
          {FILES[id]}
        </span>
        <span className="h-px flex-1 bg-[var(--t-line)]" aria-hidden="true" />
        <span className="sr-only">{SR_LABELS[id]}</span>
      </h2>
      <Reveal>{children}</Reveal>
    </section>
  )
}

function SkillRows({ rows, trailingComma }: { rows: Array<{ key: string; names: string[] }>; trailingComma?: boolean }) {
  return (
    <>
      {rows.map((g, gi) => {
        const hasCommaAfter = trailingComma || gi < rows.length - 1
        return (
          <span key={g.key} className="block pl-[2ch]">
            <span className="text-[var(--portfolio-accent)]">&quot;{g.key}&quot;</span>
            <span className="text-[var(--t-muted)]">: [</span>
            {g.names.map((n, i) => (
              <span key={n} className="inline-block">
                <span className="text-[var(--t-str)]">&quot;{n}&quot;</span>
                {i < g.names.length - 1 && <span className="text-[var(--t-muted)]">,&nbsp;</span>}
              </span>
            ))}
            <span className="text-[var(--t-muted)]">{hasCommaAfter ? '],' : ']'}</span>
          </span>
        )
      })}
    </>
  )
}

/** Skills as a JSON document: keys in the accent, strings in green. The first SHOW names are visible, the rest sit behind <details>. */
function Skills({ groups }: { groups: Array<{ key: string; names: string[] }> }) {
  const total = groups.reduce((n, g) => n + g.names.length, 0)
  let left = SHOW
  const head: typeof groups = []
  const tail: typeof groups = []
  for (const g of groups) {
    const take = g.names.slice(0, Math.max(left, 0))
    left -= take.length
    if (take.length) head.push({ key: g.key, names: take })
    const rest = g.names.slice(take.length)
    if (rest.length) tail.push({ key: g.key, names: rest })
  }
  return (
    <div className={`${RADIUS} overflow-hidden border border-[var(--t-line)] bg-[var(--t-card)]`}>
      <div className="flex items-center justify-between border-b border-[var(--t-line)] bg-[var(--t-bar)] px-4 py-2 @min-[40rem]:px-6">
        <Prompt cmd="cat skills.json" />
        <span className={`${MONO} text-[0.75rem] tabular-nums text-[var(--t-muted)]`}>{total} items</span>
      </div>
      <pre className={`${CODE} overflow-x-auto p-4 whitespace-pre-wrap [overflow-wrap:anywhere] @min-[40rem]:p-6`}>
        <code>
          <span className="text-[var(--t-muted)]">{'{'}</span>
          <SkillRows rows={head} trailingComma={tail.length > 0} />
          {tail.length > 0 && (
            <details className="group">
              <summary className={`${CODE} block cursor-pointer pl-[2ch] text-[var(--portfolio-accent)] marker:content-none hover:underline ${FOCUS}`}>
                <span className="group-open:hidden">{`// show all (${total - SHOW} more)`}</span>
                <span className="hidden group-open:inline">{'// show fewer'}</span>
              </summary>
              <SkillRows rows={tail} />
            </details>
          )}
          <span className="text-[var(--t-muted)]">{'}'}</span>
        </code>
      </pre>
    </div>
  )
}

function Projects({ data }: { data: PreparedPortfolio }) {
  const list = data.layout.projects === 'list'
  return (
    <ul className={`grid gap-6 ${list ? '' : '@min-[48rem]:grid-cols-2'}`}>
      {data.projects.map((p) => (
        <li
          key={p.name}
          className={`${RADIUS} flex min-w-0 flex-col overflow-hidden border border-[var(--t-line)] bg-[var(--t-card)] transition-colors duration-200 hover:border-[color-mix(in_srgb,var(--portfolio-accent)_45%,var(--t-line))]`}
        >
          {p.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.image.src} alt={p.image.alt} loading="lazy" width={1200} height={630} className="aspect-[1200/630] w-full border-b border-[var(--t-line)] object-cover" />
          )}
          <div className="flex flex-1 flex-col p-5 @min-[40rem]:p-6">
            <div className="flex items-start gap-3">
              <FolderGit2 className="mt-[0.2em] h-5 w-5 shrink-0 text-[var(--t-muted)]" aria-hidden="true" />
              <h3 className={`${H3} min-w-0 flex-1 text-[var(--portfolio-accent)] [overflow-wrap:anywhere]`}>{p.name}</h3>
              {p.featured && (
                <span
                  className={`${MONO} shrink-0 rounded border border-[color-mix(in_srgb,var(--portfolio-accent)_35%,transparent)] bg-[color-mix(in_srgb,var(--portfolio-accent)_12%,transparent)] px-2 py-0.5 text-[0.75rem] leading-[1.4] text-[var(--portfolio-accent)]`}
                >
                  pinned
                </span>
              )}
            </div>
            {p.description && <p className={`${BODY} mt-3`}>{p.description}</p>}
            {p.technologies.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
                {p.technologies.map((t) => (
                  <li key={t} className={TAG}>
                    {t}
                  </li>
                ))}
              </ul>
            )}
            {(p.url || p.github) && (
              <p className="mt-auto flex flex-wrap gap-3 pt-6">
                <ProjectAnchor project={p} kind="url" className={OPEN_BTN}>
                  --live
                </ProjectAnchor>
                <ProjectAnchor project={p} kind="github" className={OPEN_BTN}>
                  --source
                </ProjectAnchor>
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Career as `git log`: a fixed 24ch date column so every role lines up, then the role and what was done. */
function Experience({ data }: { data: PreparedPortfolio }) {
  return (
    <ol className="space-y-8">
      {data.experience.map((e, i) => {
        const range = dateRange(e.startDate, e.endDate)
        const title = e.role ? joinText([e.role, e.company], ' @ ') : e.company
        return (
          <li key={i} className="grid gap-2 @min-[48rem]:grid-cols-[24ch_1fr] @min-[48rem]:gap-x-[2ch]">
            <p className={`${CODE} tabular-nums text-[var(--t-muted)] ${range ? '' : 'hidden @min-[48rem]:block'}`}>
              <span className="text-[var(--portfolio-accent)]" aria-hidden="true">
                *{' '}
              </span>
              {range ?? ''}
            </p>
            <div className="min-w-0 border-l border-[var(--t-line)] pl-4 @min-[48rem]:pl-6">
              <div className="flex flex-wrap items-baseline gap-2.5">
                <h3 className={`${H3} [overflow-wrap:anywhere]`}>{title}</h3>
                {i === 0 && (
                  <span
                    className={`${MONO} rounded border border-[color-mix(in_srgb,var(--portfolio-accent)_35%,transparent)] bg-[color-mix(in_srgb,var(--portfolio-accent)_10%,transparent)] px-1.5 py-0.5 text-[0.75rem] leading-none text-[var(--portfolio-accent)]`}
                  >
                    HEAD
                  </span>
                )}
              </div>
              {e.location && <p className={`${CODE} mt-0.5 text-[var(--t-muted)]`}>{e.location}</p>}
              {e.description && <p className={`${BODY} mt-2.5`}>{e.description}</p>}
              {e.achievements.length > 0 && (
                <ul className={`${BODY} mt-3 space-y-2`}>
                  {e.achievements.map((a, j) => (
                    <li key={j} className="grid grid-cols-[2ch_1fr]">
                      <span className="text-[var(--portfolio-accent)]" aria-hidden="true">
                        +
                      </span>
                      <span className="min-w-0">{a}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function Education({ data }: { data: PreparedPortfolio }) {
  return (
    <table className="w-full border-collapse text-left">
      <caption className="sr-only">Education</caption>
      <thead className={`${CODE} hidden text-[var(--t-muted)] @min-[40rem]:table-header-group`}>
        <tr className="border-b border-[var(--t-line)]">
          <th scope="col" className="w-[20ch] py-2 pr-4 font-normal">
            years
          </th>
          <th scope="col" className="py-2 pr-4 font-normal">
            degree
          </th>
          <th scope="col" className="py-2 font-normal">
            institution
          </th>
        </tr>
      </thead>
      <tbody>
        {data.education.map((e, i) => {
          const degree = joinText([e.degree, e.field], ' in ')
          const cell = 'block py-0.5 @min-[40rem]:table-cell @min-[40rem]:py-3.5 @min-[40rem]:pr-4 align-top'
          return (
            <tr key={i} className="block border-b border-[var(--t-line)] py-3 transition-colors hover:bg-[var(--t-card)] @min-[40rem]:table-row @min-[40rem]:py-0">
              <td className={`${cell} ${CODE} tabular-nums text-[var(--t-muted)]`}>{dateRange(e.startDate, e.endDate) ?? ''}</td>
              <td className={`${cell} text-[1rem] leading-[1.6] font-semibold`}>{degree ?? e.institution}</td>
              <td className={`${cell} text-[1rem] leading-[1.6] text-[var(--t-muted)]`}>{degree ? e.institution : ''}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

function Certifications({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="space-y-3.5">
      {data.certifications.map((c, i) => (
        <li key={i} className="grid grid-cols-[4ch_1fr]">
          <span className={`${CODE} text-[var(--portfolio-accent)]`} aria-hidden="true">
            [✓]
          </span>
          <div className="min-w-0 text-[1rem] leading-[1.6]">
            <h3 className="inline font-semibold">{c.name}</h3>
            {joinText([c.issuer, c.date]) && <span className="text-[var(--t-muted)]"> · {joinText([c.issuer, c.date])}</span>}
            {c.credentialUrl && (
              <>
                <span className="text-[var(--t-muted)]"> · </span>
                <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className={`${CODE} ${LINK} whitespace-nowrap`}>
                  verify ↗
                </TrackedLink>
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

function Contact({ data, preview }: { data: PreparedPortfolio; preview: boolean }) {
  const email = data.contacts.find((c) => c.key === 'email')
  return (
    <div className="grid gap-8 @min-[64rem]:grid-cols-[1fr_1.2fr] @min-[64rem]:gap-12">
      {data.contacts.length > 0 && (
        <div className="min-w-0">
          <Prompt cmd="contact --list" className="mb-4" />
          <dl className={`${CODE} grid grid-cols-1 gap-y-3 @min-[40rem]:grid-cols-[10ch_1fr] @min-[40rem]:gap-y-2.5`}>
            {data.contacts.map((c) => (
              <div key={c.key} className="contents">
                <dt className="text-[var(--t-muted)]">{c.key}</dt>
                <dd className="min-w-0">
                  <ContactAnchor contact={c} className={`${LINK} [overflow-wrap:anywhere]`}>
                    {c.display}
                  </ContactAnchor>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      <div className={`${RADIUS} min-w-0 overflow-hidden border border-[var(--t-line)] bg-[var(--t-card)]`}>
        <div className="border-b border-[var(--t-line)] bg-[var(--t-bar)] px-4 py-2 @min-[40rem]:px-6">
          <Prompt cmd="./send-message.sh" />
        </div>
        <div className="p-4 @min-[40rem]:p-6">
          <ContactForm
            mailto={email?.href}
            preview={preview}
            buttonClassName={`${CODE} ${RADIUS} bg-[var(--portfolio-accent-fill)] px-5 py-2 font-semibold text-[var(--portfolio-on-accent-fill)] transition-opacity hover:opacity-90 ${FOCUS}`}
          />
        </div>
      </div>
    </div>
  )
}

export default function TerminalTemplate({ portfolio, preview = false }: { portfolio: Portfolio; preview?: boolean }) {
  const data = polishPortfolio(preparePortfolio(portfolio))
  const p = portfolio.content.specification.theme.mode === 'dark' ? PALETTE.dark : PALETTE.light
  const heroCentered = data.layout.hero === 'centered'
  // "LATHIKASRI M" reads as a shout in a heading, so names get the same title-casing as other resume text.
  const name = cleanTitle(data.name) || null

  // Real skills only, grouped by category; an uncategorised pile becomes one "skills" key.
  const groups = data.skillGroups
    .map((g) => ({ key: (g.category ?? 'skills').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'skills', names: g.names.filter(isRealSkill) }))
    .filter((g) => g.names.length > 0)
  const skillCount = groups.reduce((n, g) => n + g.names.length, 0)
  // The summary is printed in the hero (`cat about.md`), so it has no section of its own.
  const sections = data.sections.filter((id) => id !== 'about' && (id !== 'skills' || skillCount > 0)) as Array<Exclude<SectionId, 'hero' | 'about'>>
  const tabs = [{ id: 'hero', label: FILES.hero }, ...sections.map((id) => ({ id, label: FILES[id] }))]
  const title = name ?? data.headline ?? 'Portfolio'
  const slug = (name ?? 'portfolio').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'portfolio'
  const links = data.contacts.filter((c) => c.key !== 'phone')
  // Typing timeline: name, then headline, then about.md; each line gets at most ~1.6s.
  const nameMs = Math.min(title.length * 45, 1000)
  const headMs = data.headline ? Math.min(data.headline.length * 30, 1000) : 0
  const aboutMs = data.summary ? Math.min(data.summary.length * 12, 2200) : 0

  const render: Record<Exclude<SectionId, 'hero' | 'about'>, React.ReactNode> = {
    skills: <Skills groups={groups} />,
    experience: <Experience data={data} />,
    projects: <Projects data={data} />,
    education: <Education data={data} />,
    certifications: <Certifications data={data} />,
    contact: <Contact data={data} preview={preview} />,
  }

  return (
    <div
      className="min-h-screen bg-[var(--t-bg)] py-4 text-[var(--t-ink)] @min-[48rem]:px-8 @min-[48rem]:py-10 [font-family:var(--t-sans)]"
      style={
        {
          '--t-bg': `var(--portfolio-surface, ${p.bg})`,
          '--t-bar': p.bar,
          '--t-card': p.card,
          '--t-line': p.line,
          '--t-ink': `var(--portfolio-ink, ${p.ink})`,
          '--t-muted': `var(--portfolio-muted, ${p.muted})`,
          '--t-str': p.str,
          '--form-error': p.error,
          '--t-mono': 'var(--portfolio-font-heading, var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, Menlo, monospace)',
          '--t-sans': 'var(--portfolio-font-body, var(--font-inter), ui-sans-serif, system-ui, sans-serif)',
          backgroundImage: `radial-gradient(ellipse 80% 45% at 50% 0%, color-mix(in srgb, var(--portfolio-accent) 10%, transparent), transparent 70%), linear-gradient(${p.grid} 1px, transparent 1px), linear-gradient(90deg, ${p.grid} 1px, transparent 1px)`,
          backgroundSize: '100% 100%, 32px 32px, 32px 32px',
        } as React.CSSProperties
      }
    >
      <noscript>
        <style>{NO_SCRIPT_CSS}</style>
      </noscript>
      <div
        className={`mx-auto w-full max-w-[1120px] ${RADIUS} overflow-clip border border-[var(--t-line)] bg-[var(--t-bg)]`}
        style={{ boxShadow: p.shadow }}
      >
        <header className="sticky top-0 z-10 border-b border-[var(--t-line)] bg-[var(--t-bar)]">
          <div className={`${PAD} flex items-center justify-between gap-4 py-3`}>
            <div className="flex min-w-0 items-center gap-4">
              <span className="flex shrink-0 gap-2" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
                <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
                <span className="h-3 w-3 rounded-full bg-[#28C840]" />
              </span>
              <span className={`${CODE} min-w-0 truncate text-[var(--t-muted)]`}>~/{slug}</span>
            </div>
            <span className={`${MONO} hidden text-[0.75rem] text-[var(--t-muted)] @min-[40rem]:inline`} aria-hidden="true">
              zsh · utf-8
            </span>
          </div>
          {tabs.length > 1 && (
            <nav
              aria-label="Sections"
              className="overflow-x-auto border-t border-[var(--t-line)] [mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] [scrollbar-width:none] @min-[48rem]:[mask-image:none]"
            >
              <SectionNav
                items={tabs}
                className="flex w-max min-w-full"
                linkClassName={`${CODE} block border-r border-[var(--t-line)] px-4 py-2 whitespace-nowrap text-[var(--t-muted)] transition-colors hover:bg-[var(--t-bg)] hover:text-[var(--t-ink)] aria-[current=location]:bg-[var(--t-bg)] aria-[current=location]:text-[var(--t-ink)] aria-[current=location]:shadow-[inset_0_2px_0_var(--portfolio-accent)] ${FOCUS}`}
              />
            </nav>
          )}
        </header>

        <main>
          <section
            id="hero"
            aria-labelledby="hero-title"
            className={`relative ${PAD} scroll-mt-24 overflow-hidden`}
            style={{
              paddingBlock: D(5),
              backgroundImage: 'radial-gradient(ellipse 65% 55% at 15% 15%, color-mix(in srgb, var(--portfolio-accent) 7%, transparent), transparent 70%)',
            }}
          >
            <div className={data.heroImage && !heroCentered ? 'grid items-center gap-8 @min-[48rem]:grid-cols-[1fr_auto]' : ''}>
              <div className={`${heroCentered ? 'mx-auto text-center' : ''} min-w-0 max-w-[62ch] @min-[64rem]:max-w-[72ch]`}>
                <Prompt cmd="whoami" />
                <h1 id="hero-title" className={`${MONO} mt-2 text-[clamp(2.125rem,5.5cqi,3.625rem)] leading-[1.08] font-bold tracking-[-0.025em] text-balance [overflow-wrap:anywhere]`}>
                  <Typed text={title} duration={nameMs} />
                </h1>
                {data.headline && name && (
                  <>
                    <Prompt cmd="cat role.txt" className="mt-8" />
                    <p className={`${SANS} mt-2 text-[clamp(1.125rem,2cqi,1.375rem)] leading-[1.4] font-medium text-balance`}>
                      <Typed text={data.headline} delay={nameMs + 200} duration={headMs} />
                    </p>
                  </>
                )}
                {data.summary && (
                  <div id="about" className="scroll-mt-24">
                    <Prompt cmd="cat about.md" className="mt-8" />
                    <p className={`${BODY} mt-2 ${heroCentered ? 'mx-auto' : ''}`}>
                      <Typed text={data.summary} delay={nameMs + headMs + 400} duration={aboutMs} />
                      <span className="ml-1 inline-block h-[1em] w-[0.55ch] translate-y-[0.15em] bg-[var(--portfolio-accent)] motion-safe:animate-pulse" aria-hidden="true" />
                    </p>
                  </div>
                )}
                {data.location && <p className={`${CODE} mt-6 text-[var(--t-muted)]`}># {data.location}</p>}
                {links.length > 0 && (
                  <ul className={`mt-8 flex flex-wrap gap-3 ${heroCentered ? 'justify-center' : ''}`} aria-label="Links">
                    {links.map((c) => (
                      <li key={c.key}>
                        <ContactAnchor contact={c} className={OPEN_BTN}>
                          --{c.key}
                        </ContactAnchor>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {data.heroImage && (
                <div className={`${heroCentered ? 'mx-auto mt-8' : ''} w-36 shrink-0 @min-[48rem]:w-44`}>
                  <div className={`${RADIUS} overflow-hidden border border-[var(--t-line)] bg-[var(--t-card)] p-1.5`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={data.heroImage.src} alt={data.heroImage.alt} width={320} height={320} className="aspect-square w-full rounded-[calc(var(--portfolio-radius,8px)*0.6)] object-cover" />
                  </div>
                </div>
              )}
            </div>
          </section>

          {sections.map((id) => (
            <Section key={id} id={id}>
              {render[id]}
            </Section>
          ))}
        </main>

        <footer className={`${CODE} flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-[var(--t-line)] bg-[var(--t-bar)] py-2.5 text-[0.8125rem] tabular-nums text-[var(--t-muted)] ${PAD}`}>
          <span className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <GitBranch className="h-3.5 w-3.5 text-[var(--portfolio-accent)]" aria-hidden="true" />
              main
            </span>
            <span>UTF-8</span>
            <span>LF</span>
          </span>
          <span>
            {data.projects.length > 0 && `${data.projects.length} projects · `}© {new Date().getFullYear()}
            {name && <> {name}</>}
          </span>
        </footer>
      </div>
    </div>
  )
}
