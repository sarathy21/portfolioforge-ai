import type React from 'react'
import { EB_Garamond } from 'next/font/google'
import type { Portfolio, SectionId } from '@/types/portfolio'
import {
  NO_SCRIPT_CSS,
  cleanTitle,
  dateRange,
  isRealSkill,
  joinText,
  polishPortfolio,
  preparePortfolio,
  type PreparedPortfolio,
} from '../shared'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'
import { ContactForm, Reveal, SectionNav } from '../motion'
import { PrintButton } from './scholar-client'

// Scholar: a journal-style academic CV. Sticky sidebar, wide column of citation-formatted sections, small-caps labels,
// hairline rules, and a print stylesheet that turns it into a clean one-column CV.

const serif = EB_Garamond({ subsets: ['latin'], variable: '--font-scholar', display: 'swap' })

const PALETTE = {
  light: { bg: '#FAF6EE', ink: '#2B2620', muted: '#645A4F', rule: '#DDD3C1', card: '#FFFFFF', error: '#b42318' },
  dark: { bg: '#1C1A17', ink: '#ECE6DA', muted: '#B5AC9C', rule: '#3A352E', card: '#24211D', error: '#ffb4b4' },
}

const TITLES: Record<SectionId, string> = {
  hero: 'Home',
  about: 'Profile',
  education: 'Education',
  experience: 'Experience',
  projects: 'Selected work',
  skills: 'Skills',
  certifications: 'Certifications',
  contact: 'Correspondence',
}

const PRINT_CSS = `
@media print {
  @page { margin: 16mm; }
  [data-template="scholar"] .sc-root, [data-template="scholar"] .sc-root * { background: #fff !important; color: #000 !important; box-shadow: none !important; animation: none !important; transition: none !important; }
  [data-template="scholar"] [data-noprint], [data-template="scholar"] #contact form, [data-template="scholar"] .sc-nav { display: none !important; }
  [data-template="scholar"] [data-reveal] { opacity: 1 !important; transform: none !important; }
  [data-template="scholar"] .sc-grid { display: block !important; padding: 0 !important; }
  [data-template="scholar"] .sc-side { position: static !important; padding: 0 0 12pt !important; margin-bottom: 12pt; border-bottom: 1px solid #999; }
  [data-template="scholar"] .sc-root { font-size: 11pt !important; }
  [data-template="scholar"] .sc-main a[href^="http"]::after { content: " (" attr(href) ")"; font-size: 9pt; }
  [data-template="scholar"] details > * { display: block !important; }
  [data-template="scholar"] section, [data-template="scholar"] article, [data-template="scholar"] li { break-inside: avoid; }
}
`

const D = (rem: number) => `calc(${rem}rem*var(--portfolio-density,1))`
const HEAD = '[font-family:var(--tpl-heading)]'
// One scale: 19px reading text, 16px secondary, 15px small-caps labels, 18px section labels, fluid h1.
const BODY = 'max-w-[62ch] text-[1.1875rem] leading-[1.65] text-pretty'
const SECOND = 'text-[1rem] leading-[1.6] text-[var(--sc-muted)]'
const SMALL_CAPS = '[font-variant-caps:all-small-caps] tracking-[0.08em]'
const LABEL = `${SMALL_CAPS} text-[1.0625rem] leading-[1.4]`
const RADIUS = 'rounded-[var(--portfolio-radius,6px)]'
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--portfolio-accent)]'
const LINK = `underline decoration-[var(--sc-rule)] decoration-1 underline-offset-[4px] hover:decoration-[var(--portfolio-accent)] hover:text-[var(--portfolio-accent)] ${FOCUS}`
const MAX_SKILLS = 18

/** Ends a fragment with exactly one full stop ("B.E." stays "B.E.", not "B.E.."). */
const sentence = (s: string) => `${s.replace(/[.\s]+$/, '')}.`

function Section({ id, children }: { id: Exclude<SectionId, 'hero'>; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-8 first:mt-0" style={{ marginTop: D(4) }}>
      <h2 id={`${id}-title`} className={`${HEAD} ${LABEL} mb-6 border-b border-[var(--sc-rule)] pb-2 font-medium text-[var(--portfolio-accent)] text-balance`}>
        {TITLES[id]}
      </h2>
      <Reveal>{children}</Reveal>
    </section>
  )
}

/** Citation list: a numbered column (tabular, accent) and a hanging body, so every entry starts on the same left edge. */
function Citations({ items }: { items: Array<{ key: string; body: React.ReactNode }> }) {
  return (
    <ol className="space-y-5">
      {items.map((it, i) => (
        <li key={it.key} className={`${BODY} grid grid-cols-[2.25rem_1fr]`}>
          <span className="text-[1rem] leading-[1.9] text-[var(--portfolio-accent)] tabular-nums" aria-hidden="true">
            [{i + 1}]
          </span>
          <div className="min-w-0">{it.body}</div>
        </li>
      ))}
    </ol>
  )
}

/** Splits the groups so about MAX_SKILLS names show; each group's remainder folds behind "+ n more". */
function capSkills(groups: Array<{ label: string; names: string[] }>) {
  let left = MAX_SKILLS
  return groups.map((g) => {
    const shown = g.names.slice(0, Math.max(left, 0))
    left -= shown.length
    return { label: g.label, shown, more: g.names.slice(shown.length) }
  })
}

function Skills({ groups }: { groups: ReturnType<typeof capSkills> }) {
  return (
    <dl className="space-y-6">
      {groups
        .filter((g) => g.shown.length > 0)
        .map((g) => (
          <div key={g.label}>
            <dt className={`${LABEL} flex items-center gap-3 text-[var(--sc-muted)]`}>
              <span>{g.label}</span>
              <span aria-hidden="true" className="h-px flex-1 bg-[var(--sc-rule)]" />
            </dt>
            <dd className={`${BODY} mt-2`}>
              {g.shown.join(' · ')}
              {g.more.length > 0 && (
                <details className="mt-1">
                  <summary className={`${SECOND} w-fit cursor-pointer ${LINK}`}>+ {g.more.length} more</summary>
                  <p className="mt-2">{g.more.join(' · ')}</p>
                </details>
              )}
            </dd>
          </div>
        ))}
    </dl>
  )
}

function Timeline({ rows }: { rows: Array<{ key: string; when: string | null; title: string; sub: string | null; body?: React.ReactNode }> }) {
  return (
    <ol className="space-y-8">
      {rows.map((r) => (
        <li key={r.key} className="grid gap-1 @min-[40rem]:grid-cols-[9rem_1fr] @min-[40rem]:gap-x-8">
          <p className={`${SECOND} tabular-nums @min-[40rem]:pt-[0.2em] @min-[40rem]:text-right`}>{r.when ?? ''}</p>
          <div className="min-w-0 border-[var(--sc-rule)] @min-[40rem]:border-l @min-[40rem]:pl-8">
            <h3 className={`${HEAD} text-[1.25rem] leading-[1.3] font-medium text-balance`}>{r.title}</h3>
            {r.sub && <p className="text-[1.0625rem] leading-[1.5] italic">{r.sub}</p>}
            {r.body}
          </div>
        </li>
      ))}
    </ol>
  )
}

function Projects({ data }: { data: PreparedPortfolio }) {
  return (
    <Citations
      items={data.projects.map((p) => ({
        key: p.name,
        body: (
          <>
            {p.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image.src} alt={p.image.alt} loading="lazy" width={1200} height={630} className={`${RADIUS} mb-3 aspect-[1200/630] w-full max-w-[34rem] border border-[var(--sc-rule)] object-cover`} />
            )}
            <h3 className="inline italic">{sentence(p.name)}</h3>
            {p.description && <> {sentence(p.description)}</>}
            {p.technologies.length > 0 && <span className="text-[var(--sc-muted)]"> Built with {sentence(p.technologies.join(', '))}</span>}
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
          </>
        ),
      }))}
    />
  )
}

function Certifications({ data }: { data: PreparedPortfolio }) {
  return (
    <Citations
      items={data.certifications.map((c, i) => ({
        key: `${c.name}-${i}`,
        body: (
          <>
            <h3 className="inline italic">{sentence(c.name)}</h3>
            {c.issuer && <> {c.issuer}</>}
            {c.date ? <>, {c.date}.</> : c.issuer ? '.' : null}
            {c.credentialUrl && (
              <>
                {' '}
                <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className={LINK}>
                  Credential
                </TrackedLink>
              </>
            )}
          </>
        ),
      }))}
    />
  )
}

export default function ScholarTemplate({ portfolio, preview = false }: { portfolio: Portfolio; preview?: boolean }) {
  const data = polishPortfolio(preparePortfolio(portfolio))
  const p = portfolio.content.specification.theme.mode === 'dark' ? PALETTE.dark : PALETTE.light
  const name = cleanTitle(data.name) || null
  const email = data.contacts.find((c) => c.key === 'email')

  // Real skills only; an uncategorised pile is one "Skills" group.
  const groups = data.skillGroups
    .map((g) => ({ label: g.category ? cleanTitle(g.category) : 'Skills', names: g.names.filter(isRealSkill) }))
    .filter((g) => g.names.length > 0)
  const sections = data.sections.filter((id) => id !== 'skills' || groups.length > 0) as Array<Exclude<SectionId, 'hero'>>
  const navItems = sections.map((id) => ({ id, label: TITLES[id] }))
  const place = data.location
  const links = data.contacts

  const render: Record<Exclude<SectionId, 'hero'>, React.ReactNode> = {
    about: (
      <p className={`${BODY} first-letter:float-left first-letter:mt-[0.1em] first-letter:mr-3 first-letter:text-[4.25rem] first-letter:leading-[0.78] first-letter:text-[var(--portfolio-accent)] first-letter:[font-family:var(--tpl-heading)]`}>
        {data.summary}
      </p>
    ),
    education: (
      <Timeline
        rows={data.education.map((e, i) => {
          const degree = joinText([e.degree, e.field], ' in ')
          return { key: String(i), when: dateRange(e.startDate, e.endDate), title: degree ?? e.institution, sub: degree ? e.institution || null : null }
        })}
      />
    ),
    experience: (
      <Timeline
        rows={data.experience.map((e, i) => ({
          key: String(i),
          when: dateRange(e.startDate, e.endDate),
          title: e.role || e.company,
          sub: e.role ? joinText([e.company, e.location]) : e.location,
          body: (
            <>
              {e.description && <p className={`${BODY} mt-2`}>{e.description}</p>}
              {e.achievements.length > 0 && (
                <ul className={`${BODY} mt-2 space-y-1`}>
                  {e.achievements.map((a, j) => (
                    <li key={j} className="grid grid-cols-[1.25rem_1fr]">
                      <span aria-hidden="true" className="text-[var(--portfolio-accent)]">
                        –
                      </span>
                      <span className="min-w-0">{a}</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          ),
        }))}
      />
    ),
    projects: <Projects data={data} />,
    skills: <Skills groups={capSkills(groups)} />,
    certifications: <Certifications data={data} />,
    contact: (
      <div className="grid gap-8 @min-[48rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <dl className="space-y-3">
          {data.contacts.map((c) => (
            <div key={c.key}>
              <dt className={`${LABEL} text-[var(--sc-muted)]`}>{c.label}</dt>
              <dd className="text-[1.0625rem] leading-[1.5]">
                <ContactAnchor contact={c} className={`${LINK} [overflow-wrap:anywhere]`}>
                  {c.display}
                </ContactAnchor>
              </dd>
            </div>
          ))}
        </dl>
        <div className={`${RADIUS} min-w-0 border border-[var(--sc-rule)] bg-[var(--sc-card)] p-5 @min-[40rem]:p-6`}>
          <ContactForm
            mailto={email?.href}
            preview={preview}
            buttonClassName={`${SMALL_CAPS} ${RADIUS} bg-[var(--portfolio-accent-fill)] px-6 py-2.5 text-[1.0625rem] font-medium text-[var(--portfolio-on-accent-fill)] hover:opacity-90 ${FOCUS}`}
          />
        </div>
      </div>
    ),
  }

  return (
    <div
      className={`${serif.variable} sc-root min-h-screen bg-[var(--sc-bg)] text-[1.1875rem] leading-[1.65] text-[var(--sc-ink)] hyphens-manual [font-family:var(--sc-body)]`}
      style={
        {
          '--sc-bg': `var(--portfolio-surface, ${p.bg})`,
          '--sc-ink': `var(--portfolio-ink, ${p.ink})`,
          '--sc-muted': `var(--portfolio-muted, ${p.muted})`,
          '--sc-rule': p.rule,
          '--sc-card': p.card,
          '--form-error': p.error,
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-playfair), var(--font-scholar), Georgia, serif)',
          '--sc-body': 'var(--portfolio-font-body, var(--font-scholar), Georgia, serif)',
        } as React.CSSProperties
      }
    >
      <noscript>
        <style>{NO_SCRIPT_CSS}</style>
      </noscript>
      <style>{PRINT_CSS}</style>
      <div className="sc-grid mx-auto grid max-w-[1120px] gap-y-12 px-5 @min-[40rem]:px-8 @min-[64rem]:grid-cols-[17rem_minmax(0,1fr)] @min-[64rem]:gap-x-16" style={{ paddingBlock: D(5) }}>
        <header id="hero" className="sc-side @min-[64rem]:sticky @min-[64rem]:top-8 @min-[64rem]:self-start">
          {data.heroImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={data.heroImage.src} alt={data.heroImage.alt} width={320} height={320} className="mb-6 aspect-square w-40 rounded-full border border-[var(--sc-rule)] object-cover @min-[64rem]:w-full @min-[64rem]:max-w-[11rem] @min-[64rem]:rounded-[var(--portfolio-radius,6px)]" />
          )}
          <h1 className={`${HEAD} text-[clamp(2rem,4cqi,2.75rem)] leading-[1.15] font-medium tracking-[-0.01em] text-balance`}>{name ?? data.headline ?? 'Portfolio'}</h1>
          {name && data.headline && <p className="mt-2 text-[1.25rem] leading-[1.4] italic text-balance">{data.headline}</p>}
          {place && <p className={`${SECOND} mt-1`}>{place}</p>}
          {links.length > 0 && (
            <ul className="mt-6 space-y-1 text-[1rem] leading-[1.6]" aria-label="Contact">
              {links.map((c) => (
                <li key={c.key} className="min-w-0">
                  <ContactAnchor contact={c} className={`${LINK} [overflow-wrap:anywhere]`}>
                    {c.key === 'email' || c.key === 'phone' ? c.display : c.label}
                  </ContactAnchor>
                </li>
              ))}
            </ul>
          )}
          {navItems.length > 0 && (
            <nav aria-label="Contents" className="sc-nav mt-8 border-t border-[var(--sc-rule)] pt-5">
              <SectionNav
                items={navItems}
                className="flex flex-wrap gap-x-5 gap-y-1 @min-[64rem]:flex-col"
                linkClassName={`${LABEL} block py-1 text-[var(--sc-muted)] hover:text-[var(--portfolio-accent)] aria-[current=location]:text-[var(--portfolio-accent)] aria-[current=location]:underline aria-[current=location]:decoration-1 aria-[current=location]:underline-offset-[6px] ${FOCUS}`}
              />
            </nav>
          )}
          <PrintButton className={`${SMALL_CAPS} ${RADIUS} mt-6 border border-[var(--sc-rule)] px-4 py-2 text-[1.0625rem] hover:border-[var(--portfolio-accent)] hover:text-[var(--portfolio-accent)] ${FOCUS}`} />
        </header>

        <main className="sc-main min-w-0">
          {sections.map((id) => (
            <Section key={id} id={id}>
              {render[id]}
            </Section>
          ))}
          <footer className={`${SECOND} mt-16 border-t border-[var(--sc-rule)] pt-6 text-center`}>
            <p aria-hidden="true" className="mb-2 text-[var(--portfolio-accent)]">
              ❧
            </p>
            {name && (
              <p>
                © {new Date().getFullYear()} {name}
              </p>
            )}
          </footer>
        </main>
      </div>
    </div>
  )
}
