import type React from 'react'
import { Bricolage_Grotesque } from 'next/font/google'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  SECTION_LABELS,
  dateRange,
  joinText,
  preparePortfolio,
  type PreparedPortfolio,
} from '../shared'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'

// Creative template: loud editorial type, asymmetric grid, solid accent blocks, work first.

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-studio', display: 'swap' })

const PALETTE = {
  light: { bg: '#FFFFFF', ink: '#0A0A0A', muted: '#4D4D4D' },
  dark: { bg: '#121212', ink: '#F5F5F5', muted: '#B3B3B3' },
}

const TITLES: Partial<Record<SectionId, string>> = { projects: 'Work', certifications: 'Certified' }

const BIG = '[font-family:var(--tpl-heading)] font-extrabold tracking-[-0.035em]'
const LINK = 'font-semibold underline decoration-[3px] underline-offset-4 hover:decoration-[var(--portfolio-accent)]'

function Section({ id, children, className = '' }: { id: SectionId; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-4 border-t-[3px] border-[var(--s-ink)] px-4 py-[calc(3rem*var(--portfolio-density,1))] @3xl:px-10 @3xl:py-[calc(4rem*var(--portfolio-density,1))] ${className}`}>
      <h2 id={`${id}-title`} className={`${BIG} mb-10 text-[clamp(2.4rem,9cqi,6.5rem)] leading-[0.9]`}>
        {TITLES[id] ?? SECTION_LABELS[id]}
      </h2>
      {children}
    </section>
  )
}

function Work({ data }: { data: PreparedPortfolio }) {
  const list = data.layout.projects === 'list'
  return (
    <ul className="grid gap-5 @3xl:grid-cols-6">
      {data.projects.map((p, i) => {
        const lead = i === 0
        const span = list || i % 3 === 0 ? '@3xl:col-span-6' : '@3xl:col-span-3'
        return (
          <li
            key={p.name}
            className={`${span} flex min-w-0 flex-col rounded-[var(--portfolio-radius,0px)] border-[3px] p-5 @3xl:p-8 ${
              lead
                ? 'border-[var(--portfolio-accent-fill)] bg-[var(--portfolio-accent-fill)] text-[var(--portfolio-on-accent-fill)]'
                : 'border-[var(--s-ink)] shadow-[6px_6px_0_var(--s-ink)]'
            }`}
          >
            <h3 className={`${BIG} ${lead ? 'text-[clamp(2rem,7cqi,4.5rem)]' : 'text-[clamp(1.6rem,4cqi,2.6rem)]'} leading-[0.95]`}>{p.name}</h3>
            {p.description && (
              <p className={`mt-4 max-w-[60ch] leading-relaxed ${lead ? 'text-[17px]' : 'text-[15px]'}`}>{p.description}</p>
            )}
            {p.technologies.length > 0 && (
              <p className={`mt-4 text-[14px] font-medium ${lead ? '' : 'text-[var(--s-muted)]'}`}>{p.technologies.join(' / ')}</p>
            )}
            {(p.url || p.github) && (
              <p className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-6 text-[15px]">
                <ProjectAnchor project={p} kind="url" className={LINK}>
                  See it live
                </ProjectAnchor>
                <ProjectAnchor project={p} kind="github" className={LINK}>
                  Source
                </ProjectAnchor>
              </p>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function Skills({ data }: { data: PreparedPortfolio }) {
  if (data.layout.skills === 'cloud') {
    return (
      <p className={`${BIG} text-[clamp(1.5rem,4.5cqi,3rem)] leading-tight`}>
        {data.skills.map((s, i) => (
          <span key={s.name}>
            {s.name}
            {i < data.skills.length - 1 && <span className="text-[var(--portfolio-accent)]" aria-hidden="true"> / </span>}
          </span>
        ))}
      </p>
    )
  }
  return (
    <ul className="flex flex-wrap gap-3">
      {data.skills.map((s) => (
        <li key={s.name} className="rounded-[var(--portfolio-radius,0px)] border-2 border-[var(--s-ink)] px-3 py-1.5 text-[15px] font-semibold shadow-[3px_3px_0_var(--portfolio-accent)]">
          {s.name}
        </li>
      ))}
    </ul>
  )
}

function Rows({
  rows,
}: {
  rows: Array<{ key: string; side: string | null; title: string; sub: string | null; body?: React.ReactNode }>
}) {
  return (
    <ol className="divide-y-[3px] divide-[var(--s-ink)] border-y-[3px] border-[var(--s-ink)]">
      {rows.map((r) => (
        <li key={r.key} className="grid gap-2 py-6 @3xl:grid-cols-12 @3xl:gap-8">
          <p className="text-[14px] font-semibold text-[var(--s-muted)] @3xl:col-span-3">{r.side ?? ''}</p>
          <div className="min-w-0 @3xl:col-span-9">
            <h3 className={`${BIG} text-[clamp(1.4rem,3.4cqi,2.2rem)] leading-tight`}>{r.title}</h3>
            {r.sub && <p className="mt-1 text-[16px] font-medium">{r.sub}</p>}
            {r.body}
          </div>
        </li>
      ))}
    </ol>
  )
}

export default function StudioTemplate({ portfolio }: { portfolio: Portfolio }) {
  const data = preparePortfolio(portfolio, ['projects'])
  const p = portfolio.content.specification.theme.mode === 'dark' ? PALETTE.dark : PALETTE.light
  const email = data.contacts.find((c) => c.key === 'email')

  const render: Partial<Record<SectionId, React.ReactNode>> = {
    projects: <Work data={data} />,
    about: (
      <p className="max-w-[34ch] text-[clamp(1.35rem,3.6cqi,2.4rem)] leading-[1.25] font-medium @5xl:ml-[25%]">{data.summary}</p>
    ),
    skills: <Skills data={data} />,
    experience: (
      <Rows
        rows={data.experience.map((e, i) => ({
          key: String(i),
          side: dateRange(e.startDate, e.endDate),
          title: e.role || e.company,
          sub: e.role ? joinText([e.company, e.location]) : e.location,
          body: (
            <>
              {e.description && <p className="mt-3 max-w-[65ch] text-[15px] leading-relaxed">{e.description}</p>}
              {e.achievements.length > 0 && (
                <ul className="mt-3 max-w-[65ch] list-[square] space-y-1.5 pl-5 text-[15px] leading-relaxed marker:text-[var(--portfolio-accent)]">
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
            <p className="mt-2 text-[15px]">
              <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className={LINK}>
                View credential
              </TrackedLink>
            </p>
          ) : null,
        }))}
      />
    ),
    contact: (
      <div className="-mx-4 bg-[var(--portfolio-accent-fill)] px-4 py-10 text-[var(--portfolio-on-accent-fill)] @3xl:-mx-10 @3xl:px-10 @3xl:py-14">
        {email && (
          <ContactAnchor contact={email} className={`${BIG} block text-[clamp(1.6rem,6.5cqi,5rem)] leading-none underline decoration-[4px] underline-offset-8 [overflow-wrap:anywhere]`}>
            {email.display}
          </ContactAnchor>
        )}
        <ul className={`${email ? 'mt-8' : ''} flex flex-wrap gap-x-8 gap-y-3 text-[17px]`}>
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
    ),
  }

  return (
    <div
      className={`${display.variable} min-h-screen bg-[var(--s-bg)] text-[var(--s-ink)]`}
      style={
        {
          '--s-bg': `var(--portfolio-surface, ${p.bg})`,
          '--s-ink': `var(--portfolio-ink, ${p.ink})`,
          '--s-muted': `var(--portfolio-muted, ${p.muted})`,
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-studio), ui-sans-serif, sans-serif)',
          fontFamily: 'var(--portfolio-font-body, var(--font-geist-sans), ui-sans-serif, sans-serif)',
        } as React.CSSProperties
      }
    >
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b-[3px] border-[var(--s-ink)] px-4 py-3 @3xl:px-10">
        <a href="#hero" className={`${BIG} text-[18px]`}>
          {data.name ?? 'Portfolio'}
        </a>
        {data.sections.length > 0 && (
          <nav aria-label="Sections">
            <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[14px] font-semibold">
              {data.sections.map((id) => (
                <li key={id}>
                  <a href={`#${id}`} className="hover:underline hover:decoration-[3px] hover:underline-offset-4">
                    {TITLES[id] ?? SECTION_LABELS[id]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main>
        <section id="hero" className="px-4 pt-10 pb-14 @3xl:px-10 @3xl:pt-16 @3xl:pb-20">
          <h1
            className={`${BIG} text-[clamp(3.2rem,14cqi,12rem)] leading-[0.86] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:duration-700`}
          >
            {data.name ?? data.headline ?? 'Portfolio'}
          </h1>
          {(data.headline && data.name) || data.location ? (
            <div className="mt-10 grid gap-5 @3xl:grid-cols-12">
              {data.name && data.headline && (
                <p className="rounded-[var(--portfolio-radius,0px)] bg-[var(--portfolio-accent-fill)] p-5 text-[clamp(1.2rem,3cqi,1.9rem)] leading-snug font-semibold text-[var(--portfolio-on-accent-fill)] @3xl:col-span-7 @3xl:col-start-6 @3xl:p-8">
                  {data.headline}
                </p>
              )}
              {data.location && (
                <p className="text-[16px] font-medium text-[var(--s-muted)] @3xl:col-span-4 @3xl:col-start-1 @3xl:row-start-1 @3xl:self-end">
                  Based in {data.location}
                </p>
              )}
            </div>
          ) : null}
        </section>

        {data.sections.map((id) => (
          <Section key={id} id={id}>
            {render[id]}
          </Section>
        ))}
      </main>

      {data.name && (
        <footer className="border-t-[3px] border-[var(--s-ink)] px-4 py-5 text-[14px] font-semibold @3xl:px-10">
          © {new Date().getFullYear()} {data.name}
        </footer>
      )}
    </div>
  )
}
