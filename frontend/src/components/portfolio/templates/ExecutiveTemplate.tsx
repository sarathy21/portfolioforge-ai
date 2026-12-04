import type React from 'react'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  SECTION_LABELS,
  dateRange,
  initials,
  joinText,
  preparePortfolio,
  type PreparedPortfolio,
} from '../shared'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'

// Corporate template: navy sidebar, serif headings, conservative and print-friendly.

const PALETTE = {
  light: {
    page: '#EEF0F3', paper: '#FFFFFF', ink: '#1B2433', body: '#3A4555', muted: '#5B6576', rule: '#DCE0E6',
    side: '#1B2A41', sideText: '#F1F4F8', sideMuted: '#B8C2D1', sideRule: 'rgba(255,255,255,0.16)',
  },
  dark: {
    page: '#0B1016', paper: '#151C26', ink: '#F1F4F8', body: '#CBD3DF', muted: '#98A3B3', rule: '#2A3442',
    side: '#101824', sideText: '#F1F4F8', sideMuted: '#A3AEBD', sideRule: 'rgba(255,255,255,0.1)',
  },
}

const SIDEBAR_SECTIONS: SectionId[] = ['skills', 'contact']

const PRINT_CSS = `
@media print {
  @page { margin: 14mm; }
  [data-template="executive"] .exec-root,
  [data-template="executive"] .exec-root * { background: #fff !important; color: #000 !important; box-shadow: none !important; }
  [data-template="executive"] .exec-root { --portfolio-accent: #000; }
  [data-template="executive"] .exec-grid { display: block !important; padding: 0 !important; }
  [data-template="executive"] .exec-side { position: static !important; padding: 0 0 12pt !important; border-bottom: 1px solid #999; }
  [data-template="executive"] .exec-main a[href^="http"]::after { content: " (" attr(href) ")"; font-size: 9pt; }
  [data-template="executive"] article, [data-template="executive"] li { break-inside: avoid; }
}
`

function SideHeading({ id }: { id: SectionId }) {
  return (
    <h2 id={`${id}-title`} className="mb-3 [font-family:var(--tpl-heading)] text-lg text-[var(--e-side-text)]">
      {SECTION_LABELS[id]}
    </h2>
  )
}

function MainSection({ id, children }: { id: SectionId; children: React.ReactNode }) {
  const title = id === 'about' ? 'Profile' : SECTION_LABELS[id]
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-8 pt-[calc(2.5rem*var(--portfolio-density,1))]">
      <h2 id={`${id}-title`} className="border-b border-[var(--e-rule)] pb-2 [font-family:var(--tpl-heading)] text-[1.6rem] text-[var(--e-ink)]">
        {title}
      </h2>
      <div className="pt-6">{children}</div>
    </section>
  )
}

function Experience({ data }: { data: PreparedPortfolio }) {
  return (
    <div className="space-y-8">
      {data.experience.map((e, i) => {
        const range = dateRange(e.startDate, e.endDate)
        return (
          <article key={i}>
            <div className="flex flex-col gap-1 @2xl:flex-row @2xl:items-baseline @2xl:justify-between @2xl:gap-6">
              <h3 className="text-[17px] font-semibold text-[var(--e-ink)]">{e.role || e.company}</h3>
              {range && <p className="shrink-0 text-[14px] tabular-nums text-[var(--e-muted)]">{range}</p>}
            </div>
            {e.role && (e.company || e.location) && (
              <p className="mt-0.5 text-[15px] font-medium text-[var(--portfolio-accent)]">{joinText([e.company, e.location])}</p>
            )}
            {e.description && <p className="mt-3 text-[15px] leading-7">{e.description}</p>}
            {e.achievements.length > 0 && (
              <ul className="mt-3 space-y-2 text-[15px] leading-7">
                {e.achievements.map((a, j) => (
                  <li key={j} className="flex gap-3">
                    <span className="mt-[0.7em] h-1.5 w-1.5 shrink-0 bg-[var(--portfolio-accent)]" aria-hidden="true" />
                    <span className="min-w-0">{a}</span>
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
    <div className={`grid gap-x-8 gap-y-6 ${data.layout.projects === 'list' ? '' : '@3xl:grid-cols-2'}`}>
      {data.projects.map((p) => (
        <article key={p.name} className="border-t-2 border-[var(--e-ink)] pt-3">
          <h3 className="text-[16px] font-semibold text-[var(--e-ink)]">{p.name}</h3>
          {p.description && <p className="mt-1.5 text-[15px] leading-7">{p.description}</p>}
          {p.technologies.length > 0 && (
            <p className="mt-2 text-[14px] text-[var(--e-muted)]">{p.technologies.join(', ')}</p>
          )}
          {(p.url || p.github) && (
            <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[14px] font-medium">
              <ProjectAnchor project={p} kind="url" className="text-[var(--portfolio-accent)] underline underline-offset-4">
                Visit site
              </ProjectAnchor>
              <ProjectAnchor project={p} kind="github" className="text-[var(--portfolio-accent)] underline underline-offset-4">
                View source
              </ProjectAnchor>
            </p>
          )}
        </article>
      ))}
    </div>
  )
}

function Education({ data }: { data: PreparedPortfolio }) {
  return (
    <div className="space-y-5">
      {data.education.map((e, i) => {
        const range = dateRange(e.startDate, e.endDate)
        const degree = joinText([e.degree, e.field], ' in ')
        return (
          <article key={i} className="flex flex-col gap-1 @2xl:flex-row @2xl:justify-between @2xl:gap-6">
            <div className="min-w-0">
              <h3 className="text-[16px] font-semibold text-[var(--e-ink)]">{degree ?? e.institution}</h3>
              {degree && e.institution && <p className="text-[15px]">{e.institution}</p>}
            </div>
            {range && <p className="shrink-0 text-[14px] tabular-nums text-[var(--e-muted)]">{range}</p>}
          </article>
        )
      })}
    </div>
  )
}

function Certifications({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="divide-y divide-[var(--e-rule)]">
      {data.certifications.map((c, i) => (
        <li key={i} className="flex flex-col gap-1 py-3 first:pt-0 @2xl:flex-row @2xl:justify-between @2xl:gap-6">
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold text-[var(--e-ink)]">
              {c.credentialUrl ? (
                <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className="underline underline-offset-4">
                  {c.name}
                </TrackedLink>
              ) : (
                c.name
              )}
            </h3>
            {c.issuer && <p className="text-[14px] text-[var(--e-muted)]">{c.issuer}</p>}
          </div>
          {c.date && <p className="shrink-0 text-[14px] tabular-nums text-[var(--e-muted)]">{c.date}</p>}
        </li>
      ))}
    </ul>
  )
}

export default function ExecutiveTemplate({ portfolio }: { portfolio: Portfolio }) {
  const data = preparePortfolio(portfolio)
  const p = portfolio.content.specification.theme.mode === 'dark' ? PALETTE.dark : PALETTE.light
  const sideSections = data.sections.filter((id) => SIDEBAR_SECTIONS.includes(id))
  const mainSections = data.sections.filter((id) => !SIDEBAR_SECTIONS.includes(id))

  const main: Partial<Record<SectionId, React.ReactNode>> = {
    about: <p className="text-[17px] leading-8 text-[var(--e-ink)]">{data.summary}</p>,
    experience: <Experience data={data} />,
    projects: <Projects data={data} />,
    education: <Education data={data} />,
    certifications: <Certifications data={data} />,
  }

  return (
    <div
      className="exec-root min-h-screen bg-[var(--e-page)] text-[var(--e-body)]"
      style={
        {
          '--e-page': `var(--portfolio-surface, ${p.page})`, '--e-paper': p.paper, '--e-ink': `var(--portfolio-ink, ${p.ink})`,
          '--e-body': `var(--portfolio-ink, ${p.body})`, '--e-muted': `var(--portfolio-muted, ${p.muted})`,
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-playfair), Georgia, serif)',
          fontFamily: 'var(--portfolio-font-body, var(--font-geist-sans), ui-sans-serif, sans-serif)',
          '--e-rule': p.rule, '--e-side': p.side, '--e-side-text': p.sideText, '--e-side-muted': p.sideMuted,
          '--e-side-rule': p.sideRule,
        } as React.CSSProperties
      }
    >
      <style>{PRINT_CSS}</style>
      <div className="exec-grid mx-auto max-w-[1180px] @4xl:overflow-clip @4xl:rounded-[var(--portfolio-radius,0px)] @4xl:grid @4xl:grid-cols-[19rem_1fr] @4xl:grid-rows-[auto_1fr] @4xl:[grid-template-areas:'side_head''side_main'] @4xl:px-8 @4xl:py-12">
        <header id="hero" className="bg-[var(--e-paper)] px-6 pt-10 pb-2 @3xl:px-12 @4xl:[grid-area:head] @4xl:px-14 @4xl:pt-14">
          <h1 className="[font-family:var(--tpl-heading)] text-[clamp(2.1rem,6cqi,3.4rem)] leading-[1.1] text-[var(--e-ink)]">
            {data.name ?? data.headline ?? 'Portfolio'}
          </h1>
          {data.name && data.headline && <p className="mt-3 text-[18px] text-[var(--e-body)]">{data.headline}</p>}
          {data.location && <p className="mt-1 text-[15px] text-[var(--e-muted)]">{data.location}</p>}
          <div className="mt-6 h-[3px] w-14 bg-[var(--portfolio-accent)]" aria-hidden="true" />
        </header>

        <aside
          aria-label="Profile details"
          className="exec-side bg-[var(--e-side)] px-6 py-10 text-[var(--e-side-text)] @3xl:px-12 @4xl:sticky @4xl:top-12 @4xl:self-start @4xl:px-8 @4xl:[grid-area:side] @4xl:min-h-[calc(100vh-6rem)]"
        >
          <div
            className="flex h-24 w-24 items-center justify-center rounded-full border border-[var(--e-side-muted)] [font-family:var(--tpl-heading)] text-3xl"
            role="img"
            aria-label={data.name ? `Initials of ${data.name}` : 'Initials'}
          >
            {initials(data.name)}
          </div>

          {sideSections.map((id) => (
            <section key={id} id={id} aria-labelledby={`${id}-title`} className="mt-10 border-t border-[var(--e-side-rule)] pt-6">
              <SideHeading id={id} />
              {id === 'contact' ? (
                <ul className="space-y-3 text-[14px]">
                  {data.contacts.map((c) => (
                    <li key={c.key}>
                      <span className="block text-[13px] text-[var(--e-side-muted)]">{c.label}</span>
                      <ContactAnchor contact={c} className="underline decoration-[var(--e-side-rule)] underline-offset-4 hover:decoration-current [overflow-wrap:anywhere]">
                        {c.display}
                      </ContactAnchor>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="space-y-4 text-[14px]">
                  {data.skillGroups.map((g) => (
                    <div key={g.category ?? 'skills'}>
                      {g.category && data.skillGroups.length > 1 && (
                        <h3 className="mb-1.5 text-[13px] text-[var(--e-side-muted)]">{g.category}</h3>
                      )}
                      <ul className="space-y-1">
                        {g.names.map((n) => (
                          <li key={n}>{n}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}
        </aside>

        <main className="exec-main bg-[var(--e-paper)] px-6 pb-14 @3xl:px-12 @4xl:[grid-area:main] @4xl:px-14">
          {mainSections.map((id) => (
            <MainSection key={id} id={id}>
              {main[id]}
            </MainSection>
          ))}
          {data.name && (
            <footer className="mt-14 border-t border-[var(--e-rule)] pt-4 text-[13px] text-[var(--e-muted)]">
              © {new Date().getFullYear()} {data.name}
            </footer>
          )}
        </main>
      </div>
    </div>
  )
}
