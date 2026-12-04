import type React from 'react'
import { FolderGit2 } from 'lucide-react'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  SECTION_LABELS,
  dateRange,
  joinText,
  preparePortfolio,
  type PreparedPortfolio,
} from '../shared'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'

// Developer template: a code editor / terminal window, monospace, dense.

const FILES: Record<SectionId, string> = {
  hero: 'README.md',
  about: 'about.md',
  skills: 'skills.yaml',
  projects: 'projects/',
  experience: 'experience.log',
  education: 'education.txt',
  certifications: 'certs.txt',
  contact: 'contact.sh',
}

const PALETTE = {
  dark: { bg: '#0E1013', surface: '#161A1F', border: '#2A3039', text: '#E6E8EB', muted: '#9BA3AF', grid: 'rgba(255,255,255,0.035)' },
  light: { bg: '#F7F8FA', surface: '#FFFFFF', border: '#D3D8DF', text: '#16191D', muted: '#545B66', grid: 'rgba(15,23,42,0.045)' },
}

function Prompt({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[var(--t-muted)]">
      <span className="text-[var(--portfolio-accent)]" aria-hidden="true">$ </span>
      {children}
    </p>
  )
}

function Section({ id, children }: { id: SectionId; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-14 border-t border-[var(--t-border)] px-4 py-[calc(2.5rem*var(--portfolio-density,1))] @3xl:px-8">
      <h2 id={`${id}-title`} className="[font-family:var(--tpl-heading)] mb-6 text-sm font-semibold text-[var(--t-text)]">
        <span aria-hidden="true">
          <span className="text-[var(--portfolio-accent)]">~/</span>
          {FILES[id]}
        </span>
        <span className="sr-only">{SECTION_LABELS[id]}</span>
      </h2>
      {children}
    </section>
  )
}

function Skills({ data }: { data: PreparedPortfolio }) {
  const asConfig = data.layout.skills === 'grouped' || data.skillGroups.some((g) => g.category)
  if (asConfig) {
    return (
      <pre className="overflow-x-auto rounded-[var(--portfolio-radius,6px)] border border-[var(--t-border)] bg-[var(--t-surface)] p-4 text-[13px] leading-6 whitespace-pre-wrap">
        <code>
          <span className="text-[var(--t-muted)]"># skills.yaml</span>
          {'\n'}
          {data.skillGroups.map((g) => (
            <span key={g.category ?? 'stack'} className="block">
              <span className="text-[var(--portfolio-accent)]">{(g.category ?? 'stack').toLowerCase().replace(/\s+/g, '_')}</span>
              <span className="text-[var(--t-muted)]">: [</span>
              {g.names.join(', ')}
              <span className="text-[var(--t-muted)]">]</span>
            </span>
          ))}
        </code>
      </pre>
    )
  }
  return (
    <>
      <Prompt>ls skills/</Prompt>
      <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[13px] @xl:grid-cols-3 @4xl:grid-cols-4">
        {data.skills.map((s) => (
          <li key={s.name} className="min-w-0">
            <span className="text-[var(--portfolio-accent)]" aria-hidden="true">▸ </span>
            {s.name}
          </li>
        ))}
      </ul>
    </>
  )
}

function Projects({ data }: { data: PreparedPortfolio }) {
  const list = data.layout.projects === 'list'
  return (
    <ul className={`grid gap-4 ${list ? '' : '@3xl:grid-cols-2'}`}>
      {data.projects.map((p, i) => (
        <li
          key={p.name}
          className={`flex min-w-0 flex-col rounded-[var(--portfolio-radius,6px)] border border-[var(--t-border)] bg-[var(--t-surface)] p-4 ${
            !list && data.layout.projects === 'featured' && i === 0 ? '@3xl:col-span-2' : ''
          }`}
        >
          <div className="flex items-start gap-2">
            <FolderGit2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--t-muted)]" aria-hidden="true" />
            <h3 className="min-w-0 flex-1 text-[15px] font-semibold text-[var(--portfolio-accent)]">{p.name}</h3>
            {p.featured && (
              <span className="shrink-0 rounded-full border border-[var(--t-border)] px-2 text-[11px] text-[var(--t-muted)]">Pinned</span>
            )}
          </div>
          {p.description && <p className="mt-2 text-[13px] leading-relaxed text-[var(--t-muted)]">{p.description}</p>}
          {p.technologies.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies">
              {p.technologies.map((t) => (
                <li key={t} className="rounded border border-[var(--t-border)] px-1.5 py-0.5 text-[11px]">
                  {t}
                </li>
              ))}
            </ul>
          )}
          {(p.url || p.github) && (
            <p className="mt-auto flex flex-wrap gap-4 pt-4 text-[13px]">
              <ProjectAnchor project={p} kind="url" className="underline decoration-[var(--portfolio-accent)] underline-offset-4 hover:text-[var(--portfolio-accent)]">
                live
              </ProjectAnchor>
              <ProjectAnchor project={p} kind="github" className="underline decoration-[var(--portfolio-accent)] underline-offset-4 hover:text-[var(--portfolio-accent)]">
                source
              </ProjectAnchor>
            </p>
          )}
        </li>
      ))}
    </ul>
  )
}

function Experience({ data }: { data: PreparedPortfolio }) {
  return (
    <ol className="space-y-8">
      {data.experience.map((e, i) => {
        const range = dateRange(e.startDate, e.endDate)
        return (
          <li key={i} className="border-l border-[var(--t-border)] pl-4 @3xl:pl-6">
            {range && <p className="text-[12px] text-[var(--t-muted)]">{range}</p>}
            <h3 className="mt-1 text-[15px] font-semibold">
              {joinText([e.role, e.company], ' @ ')}
            </h3>
            {e.location && <p className="text-[12px] text-[var(--t-muted)]">{e.location}</p>}
            {e.description && <p className="mt-2 text-[13px] leading-relaxed text-[var(--t-muted)]">{e.description}</p>}
            {e.achievements.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-[13px] leading-relaxed">
                {e.achievements.map((a, j) => (
                  <li key={j} className="flex gap-2">
                    <span className="text-[var(--portfolio-accent)]" aria-hidden="true">+</span>
                    <span className="min-w-0">{a}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function Education({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="divide-y divide-[var(--t-border)] border-y border-[var(--t-border)] text-[13px]">
      {data.education.map((e, i) => {
        const range = dateRange(e.startDate, e.endDate)
        const degree = joinText([e.degree, e.field], ' in ')
        return (
          <li key={i} className="grid gap-1 py-3 @3xl:grid-cols-[10rem_1fr] @3xl:gap-6">
            <span className="text-[var(--t-muted)]">{range ?? ''}</span>
            <div className="min-w-0">
              <h3 className="font-semibold">{degree ?? e.institution}</h3>
              {degree && e.institution && <p className="text-[var(--t-muted)]">{e.institution}</p>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function Certifications({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="space-y-2 text-[13px]">
      {data.certifications.map((c, i) => (
        <li key={i} className="flex gap-2">
          <span className="text-[var(--portfolio-accent)]" aria-hidden="true">[✓]</span>
          <div className="min-w-0">
            <h3 className="inline font-semibold">{c.name}</h3>
            {joinText([c.issuer, c.date]) && <span className="text-[var(--t-muted)]"> ({joinText([c.issuer, c.date])})</span>}
            {c.credentialUrl && (
              <>
                {' '}
                <TrackedLink
                  href={c.credentialUrl}
                  event="social_click"
                  meta={{ platform: 'CREDENTIAL', certification: c.name }}
                  className="underline underline-offset-4 hover:text-[var(--portfolio-accent)]"
                >
                  verify
                </TrackedLink>
              </>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

function Contact({ data }: { data: PreparedPortfolio }) {
  return (
    <>
      <Prompt>contact --list</Prompt>
      <dl className="mt-3 grid grid-cols-[6rem_1fr] gap-x-4 gap-y-2 text-[13px]">
        {data.contacts.map((c) => (
          <div key={c.key} className="contents">
            <dt className="text-[var(--t-muted)]">{c.key}</dt>
            <dd className="min-w-0">
              <ContactAnchor contact={c} className="underline decoration-[var(--portfolio-accent)] underline-offset-4 hover:text-[var(--portfolio-accent)] [overflow-wrap:anywhere]">
                {c.display}
              </ContactAnchor>
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}

export default function TerminalTemplate({ portfolio }: { portfolio: Portfolio }) {
  const data = preparePortfolio(portfolio)
  const p = portfolio.content.specification.theme.mode === 'dark' ? PALETTE.dark : PALETTE.light
  const heroSplit = data.layout.hero === 'split'
  const heroCentered = data.layout.hero === 'centered'

  const render: Record<SectionId, () => React.ReactNode> = {
    hero: () => null,
    about: () => (
      <blockquote className="border-l-2 border-[var(--portfolio-accent)] pl-4 text-[14px] leading-7">{data.summary}</blockquote>
    ),
    skills: () => <Skills data={data} />,
    projects: () => <Projects data={data} />,
    experience: () => <Experience data={data} />,
    education: () => <Education data={data} />,
    certifications: () => <Certifications data={data} />,
    contact: () => <Contact data={data} />,
  }

  return (
    <div
      className="min-h-screen bg-[var(--t-bg)] px-3 py-4 text-[var(--t-text)] @3xl:px-8 @3xl:py-10"
      style={
        {
          '--t-bg': `var(--portfolio-surface, ${p.bg})`,
          '--t-surface': p.surface,
          '--t-border': p.border,
          '--t-text': `var(--portfolio-ink, ${p.text})`,
          '--t-muted': `var(--portfolio-muted, ${p.muted})`,
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-geist-mono), ui-monospace, monospace)',
          fontFamily: 'var(--portfolio-font-body, var(--font-geist-mono), ui-monospace, monospace)',
          backgroundImage: `linear-gradient(${p.grid} 1px, transparent 1px), linear-gradient(90deg, ${p.grid} 1px, transparent 1px)`,
          backgroundSize: '28px 28px',
        } as React.CSSProperties
      }
    >
      <div className="mx-auto max-w-[1100px] overflow-clip rounded-[var(--portfolio-radius,8px)] border border-[var(--t-border)] bg-[var(--t-bg)] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.45)]">
        <header className="sticky top-0 z-10 border-b border-[var(--t-border)] bg-[var(--t-surface)]">
          <div className="flex items-center gap-3 px-4 py-2.5">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
            </span>
            <span className="truncate text-[12px] text-[var(--t-muted)]">
              ~/{(data.name ?? 'portfolio').toLowerCase().replace(/\s+/g, '-')}
            </span>
          </div>
          {data.sections.length > 0 && (
            <nav aria-label="Sections" className="border-t border-[var(--t-border)]">
              <ul className="flex flex-wrap text-[12px]">
                {data.sections.map((id) => (
                  <li key={id}>
                    <a href={`#${id}`} className="block border-r border-[var(--t-border)] px-3 py-2 text-[var(--t-muted)] hover:bg-[var(--t-bg)] hover:text-[var(--t-text)]">
                      {FILES[id]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </header>

        <main>
          <section id="hero" className={`px-4 py-12 @3xl:px-8 @3xl:py-16 ${heroSplit ? '@4xl:grid @4xl:grid-cols-[1fr_18rem] @4xl:gap-10' : ''}`}>
            <div className={heroCentered ? 'text-center' : ''}>
              <Prompt>whoami</Prompt>
              <h1 className="[font-family:var(--tpl-heading)] mt-2 text-[clamp(1.9rem,7cqi,3.6rem)] leading-[1.05] font-bold tracking-tight">
                {data.name ?? data.headline ?? 'Portfolio'}
                <span className="ml-1 inline-block h-[0.85em] w-[0.5em] translate-y-[0.1em] bg-[var(--portfolio-accent)] motion-safe:animate-pulse" aria-hidden="true" />
              </h1>
              {data.name && data.headline && (
                <>
                  <div className="mt-6">
                    <Prompt>cat role.txt</Prompt>
                  </div>
                  <p className="mt-1 text-[15px] @3xl:text-lg">{data.headline}</p>
                </>
              )}
              {data.location && <p className="mt-3 text-[13px] text-[var(--t-muted)]"># {data.location}</p>}
            </div>
            {data.contacts.length > 0 && (
              <ul
                className={`mt-8 flex flex-wrap gap-2 text-[13px] ${heroCentered ? 'justify-center' : ''} ${
                  heroSplit ? '@4xl:mt-0 @4xl:flex-col @4xl:self-end' : ''
                }`}
                aria-label="Links"
              >
                {data.contacts
                  .filter((c) => c.key !== 'phone')
                  .map((c) => (
                    <li key={c.key}>
                      <ContactAnchor
                        contact={c}
                        className="inline-block rounded border border-[var(--t-border)] bg-[var(--t-surface)] px-3 py-1.5 hover:border-[var(--portfolio-accent)] hover:text-[var(--portfolio-accent)]"
                      >
                        --{c.key}
                      </ContactAnchor>
                    </li>
                  ))}
              </ul>
            )}
          </section>

          {data.sections.map((id) => (
            <Section key={id} id={id}>
              {render[id]()}
            </Section>
          ))}
        </main>

        <footer className="border-t border-[var(--t-border)] px-4 py-4 text-[12px] text-[var(--t-muted)] @3xl:px-8">
          <span aria-hidden="true">$ exit</span>
          <span className="sr-only">End of portfolio</span>
          {data.name && <span className="float-right">© {new Date().getFullYear()} {data.name}</span>}
        </footer>
      </div>
    </div>
  )
}
