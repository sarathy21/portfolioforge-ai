import type React from 'react'
import { Award, GraduationCap, MapPin } from 'lucide-react'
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

// Student / fresher template: friendly bento cards that keep thin content looking full.

const PALETTE = {
  light: { bg: '#F6F6FB', card: '#FFFFFF', ink: '#1A1B25', muted: '#5A5D70', border: '#E6E7EF' },
  dark: { bg: '#12131A', card: '#1B1C25', ink: '#F3F3F8', muted: '#A3A6B8', border: '#2B2D3A' },
}

// Only ink-coloured text sits on the tint; accent-coloured text is kept for plain card backgrounds (contrast).
const TINT = 'color-mix(in srgb, var(--portfolio-accent) 16%, var(--sp-card))'
const CARD =
  'min-w-0 rounded-[var(--portfolio-radius,24px)] border border-[var(--sp-border)] bg-[var(--sp-card)] p-[calc(1.25rem*var(--portfolio-density,1))] @3xl:p-[calc(1.75rem*var(--portfolio-density,1))]'
const CHIP = 'inline-block rounded-full border border-[var(--sp-border)] px-3 py-1 text-[13px] font-medium'
const BUTTON =
  'inline-flex items-center rounded-full bg-[var(--portfolio-accent-fill)] px-4 py-2 text-[14px] font-semibold text-[var(--portfolio-on-accent-fill)] hover:opacity-90'
const BUTTON_OUTLINE =
  'inline-flex items-center rounded-full border border-[var(--sp-border)] bg-[var(--sp-card)] px-4 py-2 text-[14px] font-semibold hover:border-[var(--portfolio-accent)]'

const WIDE: SectionId[] = ['projects', 'experience']

function CardTitle({ id }: { id: SectionId }) {
  return (
    <h2 id={`${id}-title`} className="[font-family:var(--tpl-heading)] mb-4 text-[20px] font-bold tracking-tight">
      {id === 'about' ? 'About me' : SECTION_LABELS[id]}
    </h2>
  )
}

function Projects({ data }: { data: PreparedPortfolio }) {
  const n = data.projects.length
  const cols = data.layout.projects === 'list' || n === 1 ? '' : n === 2 || n === 4 ? '@3xl:grid-cols-2' : '@3xl:grid-cols-3'
  return (
    <ul className={`grid gap-4 ${cols}`}>
      {data.projects.map((p, i) => {
        // An odd last tile in a 3-column grid stretches so the row never looks half empty.
        const stretch = cols === '@3xl:grid-cols-3' && i === n - 1 && n % 3 !== 0 ? (n % 3 === 1 ? '@3xl:col-span-3' : '@3xl:col-span-2') : ''
        return (
          <li
            key={p.name}
            className={`flex min-w-0 flex-col rounded-[calc(var(--portfolio-radius,24px)*0.66)] border border-[var(--sp-border)] p-5 ${stretch}`}
            style={p.featured ? { background: `linear-gradient(140deg, ${TINT}, var(--sp-card) 75%)` } : undefined}
          >
            <h3 className="text-[17px] font-bold">{p.name}</h3>
            {p.description && <p className="mt-2 text-[14px] leading-relaxed text-[var(--sp-muted)]">{p.description}</p>}
            {p.technologies.length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies">
                {p.technologies.map((t) => (
                  <li key={t} className="rounded-full bg-[var(--sp-bg)] px-2.5 py-0.5 text-[12px] font-medium">
                    {t}
                  </li>
                ))}
              </ul>
            )}
            {(p.url || p.github) && (
              <p className="mt-auto flex flex-wrap gap-2 pt-4">
                <ProjectAnchor project={p} kind="url" className={BUTTON}>
                  Live demo
                </ProjectAnchor>
                <ProjectAnchor project={p} kind="github" className={BUTTON_OUTLINE}>
                  Code
                </ProjectAnchor>
              </p>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function Education({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="space-y-3">
      {data.education.map((e, i) => {
        const range = dateRange(e.startDate, e.endDate)
        const degree = joinText([e.degree, e.field], ' in ')
        return (
          <li key={i} className="flex gap-3 rounded-[calc(var(--portfolio-radius,24px)*0.66)] p-4" style={{ background: TINT }}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--sp-card)]" aria-hidden="true">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h3 className="text-[16px] font-bold">{degree ?? e.institution}</h3>
              {degree && e.institution && <p className="text-[14px]">{e.institution}</p>}
              {range && <p className="mt-1 text-[13px] font-medium">{range}</p>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function Experience({ data }: { data: PreparedPortfolio }) {
  return (
    <ol className="space-y-5">
      {data.experience.map((e, i) => {
        const range = dateRange(e.startDate, e.endDate)
        return (
          <li key={i} className="relative border-l-2 border-[var(--portfolio-accent)] pl-4">
            <h3 className="text-[16px] font-bold">{e.role || e.company}</h3>
            {e.role && joinText([e.company, e.location]) && <p className="text-[14px]">{joinText([e.company, e.location])}</p>}
            {range && <p className="text-[13px] text-[var(--sp-muted)]">{range}</p>}
            {e.description && <p className="mt-2 text-[14px] leading-relaxed text-[var(--sp-muted)]">{e.description}</p>}
            {e.achievements.length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px] leading-relaxed marker:text-[var(--portfolio-accent)]">
                {e.achievements.map((a, j) => (
                  <li key={j}>{a}</li>
                ))}
              </ul>
            )}
          </li>
        )
      })}
    </ol>
  )
}

function Certifications({ data }: { data: PreparedPortfolio }) {
  return (
    <ul className="space-y-3">
      {data.certifications.map((c, i) => (
        <li key={i} className="flex gap-3">
          <Award className="mt-0.5 h-5 w-5 shrink-0 text-[var(--portfolio-accent)]" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="text-[15px] font-bold">
              {c.credentialUrl ? (
                <TrackedLink href={c.credentialUrl} event="social_click" meta={{ platform: 'CREDENTIAL', certification: c.name }} className="underline underline-offset-4">
                  {c.name}
                </TrackedLink>
              ) : (
                c.name
              )}
            </h3>
            {joinText([c.issuer, c.date]) && <p className="text-[13px] text-[var(--sp-muted)]">{joinText([c.issuer, c.date])}</p>}
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Narrow cards pair up side by side; a narrow card without a partner takes the full row. */
function spans(ids: SectionId[]): Record<string, string> {
  const result: Record<string, string> = {}
  let i = 0
  while (i < ids.length) {
    const id = ids[i]
    const next = ids[i + 1]
    if (!WIDE.includes(id) && next && !WIDE.includes(next)) {
      result[id] = '@3xl:col-span-3'
      result[next] = '@3xl:col-span-3'
      i += 2
    } else {
      result[id] = '@3xl:col-span-6'
      i += 1
    }
  }
  return result
}

export default function SparkTemplate({ portfolio }: { portfolio: Portfolio }) {
  const data = preparePortfolio(portfolio, ['education', 'projects'])
  const p = portfolio.content.specification.theme.mode === 'dark' ? PALETTE.dark : PALETTE.light
  // Contact lives in the hero card, so it is not repeated further down.
  const showContact = data.sections.includes('contact')
  const bodySections = data.sections.filter((id) => id !== 'contact')
  const span = spans(bodySections)

  const render: Partial<Record<SectionId, React.ReactNode>> = {
    about: <p className="text-[16px] leading-relaxed">{data.summary}</p>,
    skills: (
      <ul className="flex flex-wrap gap-2">
        {data.skills.map((s) => (
          <li key={s.name} className={CHIP}>
            {s.name}
          </li>
        ))}
      </ul>
    ),
    education: <Education data={data} />,
    projects: <Projects data={data} />,
    experience: <Experience data={data} />,
    certifications: <Certifications data={data} />,
  }

  return (
    <div
      className="min-h-screen bg-[var(--sp-bg)] text-[var(--sp-ink)]"
      style={
        {
          '--sp-bg': `var(--portfolio-surface, ${p.bg})`,
          '--sp-card': p.card,
          '--sp-ink': `var(--portfolio-ink, ${p.ink})`,
          '--sp-muted': `var(--portfolio-muted, ${p.muted})`,
          '--sp-border': p.border,
          '--tpl-heading': 'var(--portfolio-font-heading, var(--font-geist-sans), ui-sans-serif, sans-serif)',
          fontFamily: 'var(--portfolio-font-body, var(--font-geist-sans), ui-sans-serif, sans-serif)',
        } as React.CSSProperties
      }
    >
      <div className="mx-auto max-w-[1120px] px-3 py-4 @3xl:px-6 @3xl:py-8">
        {data.sections.length > 1 && (
          <nav aria-label="Sections" className="mb-4 rounded-full border border-[var(--sp-border)] bg-[var(--sp-card)] px-4 py-2">
            <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[14px] font-medium">
              {data.sections.map((id) => (
                <li key={id}>
                  <a href={`#${id}`} className="rounded-full px-2 py-1 hover:bg-[var(--sp-bg)]">
                    {SECTION_LABELS[id]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <main className="grid gap-[calc(1rem*var(--portfolio-density,1))] @3xl:grid-cols-6">
          <section
            id="hero"
            className={`${CARD} relative overflow-hidden ${showContact ? '@3xl:col-span-4' : '@3xl:col-span-6'}`}
            style={{ background: `linear-gradient(135deg, ${TINT}, var(--sp-card) 70%)` }}
          >
            <div
              className="flex h-16 w-16 items-center justify-center rounded-[calc(var(--portfolio-radius,24px)*0.66)] bg-[var(--portfolio-accent-fill)] text-2xl font-bold text-[var(--portfolio-on-accent-fill)] motion-safe:animate-in motion-safe:zoom-in-75 motion-safe:duration-500"
              role="img"
              aria-label={data.name ? `Initials of ${data.name}` : 'Initials'}
            >
              {initials(data.name)}
            </div>
            <h1 className="[font-family:var(--tpl-heading)] mt-6 text-[clamp(2.2rem,7cqi,3.8rem)] leading-[1.05] font-bold tracking-tight">
              {data.name ?? data.headline ?? 'Portfolio'}
            </h1>
            {data.name && data.headline && <p className="mt-3 max-w-[50ch] text-[18px] leading-snug">{data.headline}</p>}
            {data.location && (
              <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[var(--sp-card)] px-3 py-1 text-[14px] font-medium">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {data.location}
              </p>
            )}
          </section>

          {showContact && (
            <section id="contact" aria-labelledby="contact-title" className={`${CARD} flex flex-col @3xl:col-span-2`}>
              <CardTitle id="contact" />
              <ul className="flex flex-col gap-2">
                {data.contacts.map((c, i) => (
                  <li key={c.key}>
                    <ContactAnchor contact={c} className={`${i === 0 ? BUTTON : BUTTON_OUTLINE} w-full justify-center text-center [overflow-wrap:anywhere]`}>
                      {c.key === 'email' || c.key === 'phone' ? c.display : c.label}
                    </ContactAnchor>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {bodySections.map((id) => (
            <section key={id} id={id} aria-labelledby={`${id}-title`} className={`${CARD} scroll-mt-4 ${span[id]}`}>
              <CardTitle id={id} />
              {render[id]}
            </section>
          ))}
        </main>

        {data.name && (
          <footer className="mt-6 pb-4 text-center text-[13px] text-[var(--sp-muted)]">
            © {new Date().getFullYear()} {data.name}
          </footer>
        )}
      </div>
    </div>
  )
}
