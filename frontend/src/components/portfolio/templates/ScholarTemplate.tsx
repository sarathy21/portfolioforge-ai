import type React from 'react'
import { EB_Garamond } from 'next/font/google'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  SECTION_LABELS,
  dateRange,
  joinText,
  preparePortfolio,
  type PreparedPortfolio,
} from '../shared'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'

// Academic template: a quiet book page. One narrow serif column, small caps labels, publication-style lists.

const serif = EB_Garamond({ subsets: ['latin'], variable: '--font-scholar', display: 'swap' })

const PALETTE = {
  light: { bg: '#FBF8F1', ink: '#2B2620', muted: '#6B6157', rule: '#E2DACB' },
  dark: { bg: '#1C1A17', ink: '#ECE6DA', muted: '#B0A797', rule: '#3A352E' },
}

const TITLES: Partial<Record<SectionId, string>> = {
  about: 'Profile',
  projects: 'Selected work',
  certifications: 'Certifications',
  contact: 'Correspondence',
}

/** Ends a fragment with exactly one full stop ("B.E." stays "B.E.", not "B.E.."). */
const sentence = (s: string) => `${s.replace(/[.\s]+$/, '')}.`

const SMALL_CAPS = '[font-variant-caps:all-small-caps] tracking-[0.08em]'
const LINK = 'underline decoration-[var(--sc-rule)] decoration-1 underline-offset-[3px] hover:decoration-[var(--portfolio-accent)]'

function Section({ id, children }: { id: SectionId; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-[calc(4rem*var(--portfolio-density,1))] scroll-mt-8">
      <h2 id={`${id}-title`} className={`[font-family:var(--tpl-heading)] ${SMALL_CAPS} mb-5 border-b border-[var(--sc-rule)] pb-1 text-[1.15rem] text-[var(--portfolio-accent)]`}>
        {TITLES[id] ?? SECTION_LABELS[id]}
      </h2>
      {children}
    </section>
  )
}

/** Bibliography-style entry with a hanging indent. */
function Entry({ children }: { children: React.ReactNode }) {
  return <li className="pl-8 -indent-8">{children}</li>
}

function Skills({ data }: { data: PreparedPortfolio }) {
  const grouped = data.skillGroups.length > 1 || data.skillGroups[0]?.category
  if (!grouped) return <p>{sentence(data.skills.map((s) => s.name).join(', '))}</p>
  return (
    <div className="space-y-2">
      {data.skillGroups.map((g) => (
        <p key={g.category ?? 'other'}>
          <span className={`${SMALL_CAPS} text-[var(--sc-muted)]`}>{g.category ?? 'Other'}</span> {sentence(g.names.join(', '))}
        </p>
      ))}
    </div>
  )
}

function Experience({ data }: { data: PreparedPortfolio }) {
  return (
    <div className="space-y-8">
      {data.experience.map((e, i) => {
        const range = dateRange(e.startDate, e.endDate)
        return (
          <article key={i}>
            <h3 className="font-semibold">
              {e.role || e.company}
              {e.role && e.company && <span className="font-normal italic">, {e.company}</span>}
            </h3>
            {joinText([range, e.location], '; ') && (
              <p className="text-[0.95rem] text-[var(--sc-muted)]">{joinText([range, e.location], '; ')}</p>
            )}
            {e.description && <p className="mt-2">{e.description}</p>}
            {e.achievements.length > 0 && (
              <ul className="mt-2 space-y-1">
                {e.achievements.map((a, j) => (
                  <li key={j} className="pl-5 -indent-5">
                    <span aria-hidden="true">– </span>
                    {a}
                  </li>
                ))}
              </ul>
            )}
          </article>
        )
      })}
    </div>
  )
}

function Projects({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="space-y-4">
      {data.projects.map((p) => (
        <Entry key={p.name}>
          <h3 className="inline font-semibold">{sentence(p.name)}</h3>
          {p.description && <> {sentence(p.description)}</>}
          {p.technologies.length > 0 && <span className="italic"> {sentence(p.technologies.join(', '))}</span>}
          {p.url && (
            <>
              {' '}
              <ProjectAnchor project={p} kind="url" className={LINK}>
                Website
              </ProjectAnchor>
            </>
          )}
          {p.github && (
            <>
              {' '}
              <ProjectAnchor project={p} kind="github" className={LINK}>
                Code
              </ProjectAnchor>
            </>
          )}
        </Entry>
      ))}
    </ul>
  )
}

function Education({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="space-y-3">
      {data.education.map((e, i) => {
        const degree = joinText([e.degree, e.field], ' in ')
        const range = dateRange(e.startDate, e.endDate)
        return (
          <Entry key={i}>
            <h3 className="inline font-semibold">{sentence(degree ?? e.institution)}</h3>
            {degree && e.institution && <span className="italic"> {e.institution}</span>}
            {range ? <>, {range}.</> : degree && e.institution ? '.' : null}
          </Entry>
        )
      })}
    </ul>
  )
}

function Certifications({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="space-y-3">
      {data.certifications.map((c, i) => (
        <Entry key={i}>
          <h3 className="inline font-semibold">{sentence(c.name)}</h3>
          {c.issuer && <span className="italic"> {c.issuer}</span>}
          {c.date ? <>, {c.date}.</> : c.issuer ? '.' : null}
          {c.credentialUrl && (
            <>
              {' '}
              <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className={LINK}>
                Credential
              </TrackedLink>
            </>
          )}
        </Entry>
      ))}
    </ul>
  )
}

export default function ScholarTemplate({ portfolio }: { portfolio: Portfolio }) {
  const data = preparePortfolio(portfolio)
  const p = portfolio.content.specification.theme.mode === 'dark' ? PALETTE.dark : PALETTE.light
  const centered = data.layout.hero === 'centered'

  const render: Record<SectionId, React.ReactNode> = {
    hero: null,
    about: (
      <p className="first-letter:float-left first-letter:mt-[0.08em] first-letter:mr-2 first-letter:text-[3.6em] first-letter:leading-[0.8] first-letter:text-[var(--portfolio-accent)]">
        {data.summary}
      </p>
    ),
    skills: <Skills data={data} />,
    experience: <Experience data={data} />,
    projects: <Projects data={data} />,
    education: <Education data={data} />,
    certifications: <Certifications data={data} />,
    contact: (
      <ul className="space-y-1">
        {data.contacts.map((c) => (
          <li key={c.key}>
            <span className={`${SMALL_CAPS} inline-block w-24 text-[var(--sc-muted)]`}>{c.label}</span>
            <ContactAnchor contact={c} className={`${LINK} [overflow-wrap:anywhere]`}>
              {c.display}
            </ContactAnchor>
          </li>
        ))}
      </ul>
    ),
  }

  return (
    <div
      className={`${serif.variable} min-h-screen bg-[var(--sc-bg)] text-[1.1875rem] leading-[1.7] text-[var(--sc-ink)]`}
      style={
        {
          '--sc-bg': `var(--portfolio-surface, ${p.bg})`,
          '--sc-ink': `var(--portfolio-ink, ${p.ink})`,
          '--sc-muted': `var(--portfolio-muted, ${p.muted})`,
          '--sc-rule': p.rule,
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-scholar), Georgia, serif)',
          fontFamily: 'var(--portfolio-font-body, var(--font-scholar), Georgia, serif)',
        } as React.CSSProperties
      }
    >
      <div className="mx-auto max-w-[65ch] px-5 py-16 @3xl:py-24">
        <header id="hero" className={centered ? 'text-center' : ''}>
          <h1 className="[font-family:var(--tpl-heading)] text-[clamp(2.2rem,6cqi,3rem)] leading-tight font-medium">{data.name ?? data.headline ?? 'Portfolio'}</h1>
          {data.name && data.headline && <p className="mt-2 text-[1.3rem] italic">{data.headline}</p>}
          {data.location && <p className="mt-1 text-[var(--sc-muted)]">{data.location}</p>}
          {data.sections.length > 0 && (
            <nav aria-label="Contents" className="mt-8">
              <ul className={`flex flex-wrap gap-x-5 gap-y-1 ${SMALL_CAPS} text-[1.05rem] ${centered ? 'justify-center' : ''}`}>
                {data.sections.map((id) => (
                  <li key={id}>
                    <a href={`#${id}`} className={LINK}>
                      {TITLES[id] ?? SECTION_LABELS[id]}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </header>

        <main>
          {data.sections.map((id) => (
            <Section key={id} id={id}>
              {render[id]}
            </Section>
          ))}
        </main>

        <footer className="mt-20 text-center text-[0.95rem] text-[var(--sc-muted)]">
          <p aria-hidden="true" className="mb-2 text-[var(--portfolio-accent)]">
            ❧
          </p>
          {data.name && (
            <p>
              © {new Date().getFullYear()} {data.name}
            </p>
          )}
        </footer>
      </div>
    </div>
  )
}
