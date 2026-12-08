import assert from 'node:assert/strict'
import Module from 'node:module'
import test from 'node:test'
import type React from 'react'
import type { Portfolio, ResumeAnalysis } from '../src/types/portfolio'
import { DEMO_RESUME, makeDemoPortfolio } from '../src/lib/demo-portfolio'

// next/font/google only works inside the Next.js compiler; stub it so templates render under tsx.
const moduleWithLoad = Module as unknown as { _load: (request: string, ...rest: unknown[]) => unknown }
const originalLoad = moduleWithLoad._load
moduleWithLoad._load = function (request: string, ...rest: unknown[]) {
  if (request === 'next/font/google') {
    return new Proxy({}, { get: () => () => ({ className: 'font-stub', variable: 'font-stub-var', style: { fontFamily: 'serif' } }) })
  }
  return originalLoad.call(this, request, ...rest)
}

async function render(portfolio: Portfolio, preview = false): Promise<string> {
  const { renderToString } = await import('react-dom/server')
  const { createElement } = await import('react')
  const { default: TemplateFactory } = await import('../src/components/portfolio/TemplateFactory')
  return renderToString(createElement(TemplateFactory as React.ComponentType<{ portfolio: Portfolio; preview?: boolean }>, { portfolio, preview }))
}

const h1Count = (html: string) => html.match(/<h1[\s>]/g)?.length ?? 0
const visible = (html: string) => html.replace(/<(style|noscript)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
/** Every section must hold more than its heading. */
function assertNoEmptySection(html: string) {
  for (const [, id, body] of html.matchAll(/<section id="([a-z]+)"[^>]*>([\s\S]*?)<\/section>/g)) {
    const text = visible(body.replace(/<h2[\s\S]*?<\/h2>/g, '')).replace(/\s+/g, ' ').trim()
    assert.ok(text.length > 20, `section ${id} is empty`)
  }
}

// Real-world shape: a flat list of skills with section headings mixed in, placeholder project titles, no photo.
const JUNK = ['SOFT SKILLS', 'DEPLOYMENT & HOSTING', 'DECLARATION', 'Signature', 'Cisco Routing From Systech – 2023 – 2024']
const REAL = ['HTML', 'CSS', 'React.js and Next.js', 'MySQL', 'AWS – EC2', 'S3', 'Lambda', 'Git', 'Docker', 'Figma', 'Python', 'Linux']
const MESSY: ResumeAnalysis = {
  personal: { name: 'Kiran Rao', email: null, phone: null, location: null, linkedin: null, github: null, website: null },
  professional: { headline: 'UI/UX DESIGNER', summary: 'Designer who builds small web apps. EDUCATIONAL QUALIFICATIONS Bachelor of Design, CGPA 7.1' },
  skills: [...REAL.slice(0, 6), ...JUNK, ...REAL.slice(6)].map((name) => ({ name, category: null, proficiency: null })),
  experience: [],
  education: [],
  projects: [
    { name: 'TITLE', description: 'TRAVEL LANDING PAGE – a booking site redesign.', technologies: [], url: null, github: null },
    { name: 'Untitled', description: null, technologies: [], url: null, github: null },
  ],
  certifications: [],
}

test('cobalt: demo data renders every section, one h1, both menus and the contact form (light, dark, preview)', async () => {
  for (const [mode, preview] of [['light', false], ['dark', false], ['light', true]] as const) {
    const html = await render(makeDemoPortfolio('cobalt', mode), preview)
    assert.match(html, /data-template="cobalt"/)
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assert.match(html, /<nav[^>]*aria-label="Sections"/)
    assert.match(html, /<button[^>]*aria-expanded="false"[^>]*aria-controls="mobile-menu"/)
    for (const id of ['hero', 'projects', 'about', 'skills', 'experience', 'contact']) assert.ok(html.includes(`href="#${id}"`), `nav link to ${id} missing`)
    for (const id of ['about', 'skills', 'experience', 'projects', 'education', 'certifications', 'contact']) assert.ok(html.includes(`<section id="${id}"`), `${id} section missing`)
    assertNoEmptySection(html)
    assert.match(html, /<form/)
    assert.match(html, /data-bar=/, 'rated demo skills show a progress bar')
    assert.match(visible(html), /Selected\s+Work/)
    assert.match(visible(html), /Something great together/)
    assert.match(visible(html), /Based in Chennai, India/)
    assert.match(visible(html), /Years of Experience/)
    // Nothing invented: no resume URL means no CV button; no client counts or taglines exist in the data.
    assert.doesNotMatch(visible(html), /Download Resume|Happy Clients|Awards|Trusted By|Blog/i)
  }
})

test('cobalt: messy real-world data renders cleaned, with eight skills shown and the rest behind a toggle', async () => {
  for (const mode of ['light', 'dark'] as const) {
    const html = await render(makeDemoPortfolio('cobalt', mode, MESSY))
    const seen = visible(html)
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(seen, /\bnull\b|\bundefined\b/)
    assertNoEmptySection(html)
    for (const junk of [...JUNK, 'TITLE', 'Untitled', 'EDUCATIONAL QUALIFICATIONS', 'CGPA']) assert.ok(!seen.includes(junk), `junk shown: ${junk}`)
    assert.match(seen, /UI\/UX\s+Designer/)
    assert.match(seen, /Travel Landing Page/)
    const skills = html.split('<section id="skills"')[1].split('</section>')[0]
    const [cards, hidden] = skills.split('<details')
    assert.equal(cards.match(/<li /g)?.length, 8)
    assert.equal(hidden.match(/<li /g)?.length, REAL.length - 8)
    assert.match(hidden, /Show all skills[\s\S]*4[\s\S]*more/)
    assert.doesNotMatch(html, /data-bar=/, 'no level given, so no bars are invented')
    assert.match(html, /src="\/demo\/avatar-1\.svg"/)
    assert.match(html, /src="\/demo\/cover-1\.svg"/)
    // No experience, location or contact details: none of those parts appear.
    for (const id of ['experience', 'education', 'certifications', 'contact']) assert.ok(!html.includes(`id="${id}"`), `${id} rendered with no data`)
    assert.doesNotMatch(seen, /Years|Based in|Let’s talk/)
    assert.doesNotMatch(html, /<form/)
  }
})

test('cobalt: only a name still renders one h1 and no sections, nav or form', async () => {
  const bare: ResumeAnalysis = { ...MESSY, professional: { headline: null, summary: null }, skills: [{ name: 'DECLARATION', category: null, proficiency: null }], projects: [] }
  const html = await render(makeDemoPortfolio('cobalt', 'light', bare))
  assert.equal(h1Count(html), 1)
  assert.doesNotMatch(html, /<nav|<form|<h2|<section id="(?!hero)/)
})

test('cobalt: registered as a light, free, new designer template; accent defaults to blue and follows a custom accent', async () => {
  const { TEMPLATE_IDS, DEFAULT_TEMPLATE_MODE } = await import('../src/lib/template-ids')
  const { PORTFOLIO_TEMPLATES } = await import('../src/lib/portfolio-templates')
  assert.ok((TEMPLATE_IDS as readonly string[]).includes('cobalt'))
  assert.equal(DEFAULT_TEMPLATE_MODE.cobalt, 'light')
  const meta = PORTFOLIO_TEMPLATES.find((t) => t.id === 'cobalt')!
  assert.deepEqual([meta.name, meta.category, meta.tier, meta.isNew], ['Cobalt', 'Designer / UI-UX', 'free', true])

  assert.match(await render(makeDemoPortfolio('cobalt')), /--portfolio-accent-fill:#0b4ff5/)
  const base = makeDemoPortfolio('cobalt')
  const custom = { ...base, content: { ...base.content, specification: { ...base.content.specification, theme: { mode: 'light', accent: 'purple', custom: { accentColor: '#0A7A3B' } } } } } as unknown as Portfolio
  const html = await render(custom)
  assert.match(html, /--portfolio-accent-fill:#0a7a3b/)
  assert.doesNotMatch(html, /#0b4ff5/i, 'no hard-coded blue left once the accent changes')
  assert.equal((await render(makeDemoPortfolio('cobalt', 'light', DEMO_RESUME))).includes('avatar-1.svg'), true)
})
