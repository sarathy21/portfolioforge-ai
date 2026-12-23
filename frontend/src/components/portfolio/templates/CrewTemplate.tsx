import type React from 'react'
import type { Portfolio } from '@/types/portfolio'
import { ContactAnchor, ProjectAnchor, TrackedLink } from '../links'
import { PLACEHOLDER_AVATARS, dateRange, isRealSkill, joinText, pickSkills, preparePortfolio } from '../shared'
import { CopyEmail, CrewMotion } from './crew-client'

// Crew 3D: a cursor "crew" builds the page as you scroll, around a pinned 3D stack.
// Styles and motion live in public/templates/crew.css and crew.js.

const Arrow = () => (
  <svg className="arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M2 10 10 2M4 2h6v6" />
  </svg>
)

const Heading = ({ first, second, id }: { first: string; second: string; id?: string }) => (
  <h2 id={id} data-build>
    {first}
    <br />
    <span className="red">{second}</span>
  </h2>
)

export default function CrewTemplate({ portfolio, preview = false, live3d = false }: { portfolio: Portfolio; preview?: boolean; live3d?: boolean }) {
  const data = preparePortfolio(portfolio)
  const dark = portfolio.content.specification.theme.mode === 'dark'
  const animate = !preview || live3d
  const has = (id: string) => data.sections.includes(id as never)

  const name = data.name ?? 'Portfolio'
  const words = name.split(/\s+/).filter(Boolean)
  const longest = Math.max(...words.map((w) => w.length), 1)
  const photo = data.heroImage ?? { src: PLACEHOLDER_AVATARS[0], alt: 'Placeholder portrait illustration' }
  const email = data.contacts.find((c) => c.key === 'email')
  const projects = has('projects') ? data.projects.slice(0, 6) : []

  const groups = data.skillGroups
    .map((g) => ({ title: g.category ?? 'Skills', names: g.names.filter(isRealSkill) }))
    .filter((g) => g.names.length > 0)
  const layers = has('skills') ? groups.slice(0, 4) : []
  // The stack has four layers; anything further is listed under About, or kept in the last layer without one.
  const extra = groups.slice(4)
  const showAbout = has('about') && !!data.summary
  if (layers.length && extra.length && !showAbout) layers[3] = { title: 'More', names: groups.slice(3).flatMap((g) => g.names) }

  const experience = has('experience') ? data.experience : []
  const education = has('education') ? data.education : []
  const certifications = has('certifications') ? data.certifications : []
  const entries = [
    ...experience.map((e, i) => ({ kind: 'experience', key: `w${i}`, title: e.role || e.company, sub: e.role ? joinText([e.company, e.location]) : e.location, when: dateRange(e.startDate, e.endDate), details: e.achievements, link: null as null | { href: string; name: string } })),
    ...education.map((e, i) => ({ kind: 'education', key: `e${i}`, title: joinText([e.degree, e.field], ' in ') ?? e.institution, sub: e.degree || e.field ? e.institution || null : null, when: dateRange(e.startDate, e.endDate), details: [] as string[], link: null })),
    ...certifications.map((c, i) => ({ kind: 'certifications', key: `c${i}`, title: c.name, sub: c.issuer, when: c.date, details: [] as string[], link: c.credentialUrl ? { href: c.credentialUrl, name: c.name } : null })),
  ]
  const recordId = entries[0]?.kind
  // The first entry of each later kind carries that section's id, so deep links keep working.
  const anchorFor = (i: number) => (entries[i].kind !== recordId && entries[i - 1]?.kind !== entries[i].kind ? entries[i].kind : undefined)
  const showContact = has('contact') && data.contacts.length > 0

  const stats = [
    { label: 'Projects', value: projects.length },
    { label: 'Roles held', value: experience.length },
    { label: 'Credentials', value: certifications.length },
    { label: 'Skills', value: groups.reduce((n, g) => n + g.names.length, 0) },
  ]
    .filter((s) => s.value > 0)
    .slice(0, 3)
  const teaser = data.summary?.match(/^.{20,180}?[.!?](\s|$)/)?.[0].trim() ?? data.summary

  const nav = [
    projects.length > 0 && ['#projects', 'Work'],
    layers.length > 0 && ['#skills', 'Stack'],
    showAbout && ['#about', 'About'],
    showContact && ['#contact', 'Contact'],
  ].filter(Boolean) as Array<[string, string]>

  return (
    <div
      className="crew"
      data-static={animate ? undefined : ''}
      style={
        {
          '--bg': `var(--portfolio-surface, ${dark ? '#07070b' : '#f6f2ec'})`,
          '--ink': `var(--portfolio-ink, ${dark ? '#f4f1ec' : '#17141a'})`,
          '--dim': `var(--portfolio-muted, ${dark ? '#a09da6' : '#5c5862'})`,
          '--red': 'var(--portfolio-accent)',
          '--crew-h1': `clamp(2.4rem, min(6.8cqi, ${(48 / longest).toFixed(1)}cqi + 1.5rem), 6.2rem)`,
          colorScheme: dark ? 'dark' : 'light',
        } as React.CSSProperties
      }
    >
      <link rel="stylesheet" href="/templates/crew.css" precedence="default" />
      {animate && <CrewMotion />}
      <div className="progress" aria-hidden="true" />

      <nav className="nav" aria-label="Main">
        <a className="logo" href="#hero" aria-label="Home">
          {name.charAt(0).toUpperCase()}
        </a>
        {nav.map(([href, label]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>

      <main>
        <section className="hero" id="hero">
          <p className="hero-word" aria-hidden="true">
            PORTFOLIO
          </p>
          <img className="portrait" src={photo.src} alt={photo.alt} />
          <div className="intro">
            <p className="hello" data-build>
              Hello, I&apos;m
            </p>
            <h1 data-build>
              {words.map((w, i) => (
                <span key={i}>
                  {i > 0 && <br />}
                  {i > 0 && ' '}
                  {w}
                </span>
              ))}
              <span className="red">.</span>
            </h1>
            {data.headline && (
              <p className="role" data-build>
                {data.headline}
              </p>
            )}
            {teaser && (
              <p className="bio" data-build="type">
                {teaser}
              </p>
            )}
            {projects.length > 0 && (
              <a className="btn" href="#projects" data-build>
                View work <Arrow />
              </a>
            )}
            {data.location && (
              <p className="place" data-build="type">
                {data.location}
              </p>
            )}
          </div>
          <dl className="hero-stats">
            {stats.map((s) => (
              <div key={s.label} data-build>
                <dt>{s.label}</dt>
                <dd>{String(s.value).padStart(2, '0')}</dd>
              </div>
            ))}
          </dl>
        </section>

        {projects.length > 0 && (
          <section className="wrap" id="projects">
            <Heading first="Work made" second="to be used." />
            <div className="projects">
              {projects.map((p, i) => (
                <article key={p.name} className={i % 2 ? 'project flip' : 'project'}>
                  <figure className="piece" data-build>
                    {p.image ? (
                      <img className="cover" src={p.image.src} alt={p.image.alt} />
                    ) : (
                      <div className="tile" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </div>
                    )}
                  </figure>
                  <div data-build>
                    <h3>{p.name}</h3>
                    {p.description && <p className="kind">{p.description}</p>}
                    {p.technologies.length > 0 && (
                      <p className="tags">
                        {p.technologies.map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </p>
                    )}
                    {(p.url || p.github) && (
                      <p className="links-row">
                        <ProjectAnchor project={p} kind="url" className="btn">
                          Live site <Arrow />
                        </ProjectAnchor>
                        <ProjectAnchor project={p} kind="github" className="btn ghost">
                          Code <Arrow />
                        </ProjectAnchor>
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {layers.length > 0 && (
          <section className="stack" id="skills" aria-labelledby="crew-stack">
            <div className="stage wrap">
              <figure>
                <canvas data-model="/templates/crew/stack.glb" role="img" aria-label="3D model of a web app split into four layers" />
              </figure>
              <div>
                <h2 id="crew-stack">
                  The full <span className="red">stack.</span>
                </h2>
                <ol className="layers">
                  {layers.map((g, i) => (
                    <li key={i}>
                      <h3>{g.title}</h3>
                      <p>{g.names.join(', ')}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>
        )}

        {entries.length > 0 && (
          <section className="wrap split" id={recordId}>
            <div>
              <Heading first="The path" second="so far." />
              <p className="big" data-build>
                {entries.length}
                <span>.</span>
              </p>
              <p data-build="type">{entries.length === 1 ? 'milestone along the way.' : 'milestones along the way.'}</p>
            </div>
            <ol className="timeline">
              {entries.map((e, i) => (
                <li key={e.key} id={anchorFor(i)} data-build>
                  <div>
                    <h3>{e.title}</h3>
                    {e.sub && <p>{e.sub}</p>}
                    {e.details.map((d) => (
                      <p key={d}>{d}</p>
                    ))}
                    {e.link && (
                      <p>
                        <TrackedLink href={e.link.href} event="social_click" meta={{ platform: 'CREDENTIAL', certification: e.link.name }}>
                          View credential
                        </TrackedLink>
                      </p>
                    )}
                  </div>
                  {e.when && <span>{e.when}</span>}
                </li>
              ))}
            </ol>
          </section>
        )}

        {showAbout && (
          <section className="wrap" id="about">
            <Heading first="Behind" second="the work." />
            <div className="about-text">
              <p data-build="type">{data.summary}</p>
            </div>
            {layers.length > 0 && (
              <div className="about-grid">
                {extra.length > 0 && (
                  <div data-build>
                    <h3>Also in the kit</h3>
                    <dl className="skills">
                      {extra.map((g, i) => (
                        <div key={i}>
                          <dt>{g.title}</dt>
                          <dd>{g.names.join(', ')}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
                <div className="note" data-build>
                  <p>
                    {pickSkills(data.skills, 3).top.map((s) => (
                      <span key={s.name}>
                        {s.name}
                        <br />
                      </span>
                    ))}
                  </p>
                  <small>Focus</small>
                </div>
              </div>
            )}
          </section>
        )}

        {showContact && (
          <section className="wrap contact" id="contact">
            <div>
              <Heading first="Let's make" second="something." />
              <p data-build="type">Hiring, or have a project in mind? Send me a message.</p>
              {email && (
                <p className="actions" data-build>
                  <ContactAnchor contact={email} className="btn">
                    Say hello <Arrow />
                  </ContactAnchor>
                  <CopyEmail email={email.display} />
                </p>
              )}
            </div>
            <dl className="links" data-build>
              {data.contacts.map((c) => (
                <div key={c.key}>
                  <dt>{c.label}</dt>
                  <dd>
                    <ContactAnchor contact={c}>{c.display}</ContactAnchor>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="dock" data-crew="dock">
              <p>
                Built live.
                <br />
                <span className="red">By the crew.</span>
              </p>
            </div>
          </section>
        )}
      </main>

      <footer className="wrap foot">
        <span>
          © {new Date().getFullYear()} {name}
        </span>
        <a href="#hero">Back to top</a>
      </footer>

      <div className="bar mono" data-crew="bar" hidden>
        <span data-crew="status" role="status" />
        <button type="button" data-crew="pause">
          Pause
        </button>
        <button type="button" data-crew="stop" className="stop">
          Stop
        </button>
      </div>
      <div data-crew="layer" aria-hidden="true" />
    </div>
  )
}
