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

// Real-world shape: one flat list of skills with section headings and sentences mixed in, nothing else filled in.
const JUNK = ['SOFT SKILLS', 'DEPLOYMENT & HOSTING', 'CERTIFICATIONS & WORKSHOPS', 'ACHIEVEMENTS', 'DECLARATION', 'Signature', 'References available on request', 'Cisco Routing From Systech – 2023 – 2024', 'A very long sentence about extracting analytical insights from data sets']
const REAL = [
  'HTML', 'CSS', 'React.js and Next.js', 'Dynamo DB', 'MySQL', 'Supabase (Postgres)', 'Technical SEO', 'AWS – EC2', 'S3', 'Iam', 'Lambda', 'VPC', 'API gateway', 'Route53',
  'AZURE', 'Gemini API', 'NVIDIA NIM', 'GROQ API', 'Git', 'VS', 'Docker', 'Dokploy.', 'Prompt Engineering', 'Opencode', 'Aws', 'Github pages.', 'Adaptability', 'Team collaboration',
  'Problem solving', 'Computer Hardware', 'Networking', 'Microsoft Server', 'JavaScript', 'TypeScript', 'Python', 'Node.js', 'PostgreSQL', 'Redis', 'GraphQL', 'Tailwind CSS', 'Figma', 'Linux', 'Bash',
]
const MESSY: ResumeAnalysis = {
  personal: { name: 'Kiran Rao', email: null, phone: null, location: null, linkedin: null, github: null, website: null },
  professional: { headline: null, summary: 'MCA student who builds small web apps.' },
  skills: [...REAL.slice(0, 20), ...JUNK, ...REAL.slice(20)].map((name) => ({ name, category: null, proficiency: null })),
  experience: [],
  education: [],
  projects: [
    { name: 'Job Portal', description: 'Lists jobs.', technologies: [], url: null, github: null },
    { name: 'Chatbot', description: null, technologies: [], url: null, github: null },
  ],
  certifications: [],
}


const messy = (template: string, mode: 'light' | 'dark' = 'light') => makeDemoPortfolio(template, mode, MESSY)
const bareData: ResumeAnalysis = { ...MESSY, professional: { headline: null, summary: null }, skills: [{ name: 'DECLARATION', category: null, proficiency: null }], projects: [] }

test('terminal: demo data renders the window, tabs, JSON skills, git log, repo cards, status bar and contact form', async () => {
  for (const [mode, preview] of [['dark', false], ['light', false], ['dark', true]] as const) {
    const html = await render(makeDemoPortfolio('terminal', mode), preview)
    assert.match(html, /data-template="terminal"/)
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assert.match(html, /<nav[^>]*aria-label="Sections"/)
    for (const f of ['about.md', 'skills.json', 'git.log', 'projects/', 'education.tsv', 'certs.txt', 'contact.sh']) assert.ok(html.includes(f), `${f} tab missing`)
    for (const id of ['hero', 'skills', 'experience', 'projects', 'education', 'certifications', 'contact']) assert.ok(html.includes(`<section id="${id}"`), `${id} section missing`)
    assert.ok(!html.includes('<section id="about"'), 'the about text lives in the hero')
    assertNoEmptySection(html)
    assert.match(html, /\$ <\/span>whoami|whoami/)
    assert.match(html, /Priya Sharma/)
    assert.match(html, /<table/)
    assert.match(html, /--live/)
    assert.match(html, /\.\/send-message\.sh/)
    assert.match(html, /<form/)
    assert.match(html, />main</)
  }
})

test('terminal: messy data keeps 12 skills visible, the rest behind a keyboard-reachable details, no junk, no empty sections', async () => {
  for (const mode of ['dark', 'light'] as const) {
    const html = await render(messy('terminal', mode))
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assertNoEmptySection(html)
    for (const junk of JUNK) assert.ok(!visible(html).includes(junk), `junk skill shown: ${junk}`)
    const [shown, hidden] = html.split('<details')
    assert.match(hidden, /<summary[\s\S]*show all \(31 more\)/)
    assert.equal(shown.split('<section id="skills"')[1].match(/text-\[var\(--t-str\)\]/g)?.length, 12)
    assert.equal(hidden.split('</details>')[0].match(/text-\[var\(--t-str\)\]/g)?.length, REAL.length - 12)
    for (const id of ['experience', 'education', 'certifications', 'contact']) assert.ok(!html.includes(`<section id="${id}"`), `${id} rendered with no data`)
    assert.doesNotMatch(html, /<form|<img/)
  }
})

test('terminal: only a name renders one h1, no sections and no form', async () => {
  const html = await render(makeDemoPortfolio('terminal', 'dark', bareData))
  assert.equal(h1Count(html), 1)
  assert.doesNotMatch(html, /<form|<h2|<section id="(?!hero)/)
})

test('terminal: custom accent, fonts and radius apply and no default accent is hard-coded', async () => {
  const base = makeDemoPortfolio('terminal', 'dark')
  const custom = { ...base, content: { ...base.content, specification: { ...base.content.specification, theme: { mode: 'dark', accent: 'purple', custom: { accentColor: '#00B894', radius: 'none', headingFont: 'playfair-display', bodyFont: 'inter' } } } } } as unknown as Portfolio
  const html = await render(custom)
  assert.match(html, /--portfolio-accent-fill:#00b894/)
  assert.match(html, /--portfolio-font-heading:/)
  assert.match(html, /--portfolio-font-body:/)
  assert.match(html, /--portfolio-radius:/)
})

test('scholar: demo data renders sidebar, sections, print button and contact form (light, dark, preview)', async () => {
  for (const [mode, preview] of [['light', false], ['dark', false], ['light', true]] as const) {
    const html = await render(makeDemoPortfolio('scholar', mode), preview)
    assert.match(html, /data-template="scholar"/)
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assert.match(html, /<nav[^>]*aria-label="Contents"/)
    for (const id of ['about', 'education', 'experience', 'projects', 'skills', 'certifications', 'contact']) assert.ok(html.includes(`<section id="${id}"`), `${id} section missing`)
    assertNoEmptySection(html)
    assert.match(html, /Print \/ Save as PDF/)
    assert.match(html, /@media print/)
    assert.match(html, /<form/)
    assert.match(html, /first-letter:float-left/, 'drop cap')
    assert.doesNotMatch(visible(html), /\.\./)
  }
})

test('scholar: messy data hides junk skills, keeps them in one group, and drops empty sections', async () => {
  for (const mode of ['light', 'dark'] as const) {
    const html = await render(messy('scholar', mode))
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assertNoEmptySection(html)
    for (const junk of JUNK) assert.ok(!visible(html).includes(junk), `junk skill shown: ${junk}`)
    assert.match(visible(html), /\+\s*25\s*more/)
    for (const id of ['experience', 'education', 'certifications', 'contact']) assert.ok(!html.includes(`<section id="${id}"`), `${id} rendered with no data`)
    assert.doesNotMatch(html, /<form/)
  }
})

test('scholar: only a name renders one h1 and no sections', async () => {
  const html = await render(makeDemoPortfolio('scholar', 'light', bareData))
  assert.equal(h1Count(html), 1)
  assert.doesNotMatch(html, /<form|<h2|<section id="(?!hero)/)
})

test('scholar: custom fonts apply', async () => {
  const base = makeDemoPortfolio('scholar', 'light')
  const custom = { ...base, content: { ...base.content, specification: { ...base.content.specification, theme: { mode: 'light', accent: 'purple', custom: { headingFont: 'fraunces', bodyFont: 'inter' } } } } } as unknown as Portfolio
  const html = await render(custom)
  assert.match(html, /--portfolio-font-heading:/)
  assert.match(html, /--portfolio-font-body:/)
})

test('studio: demo data renders hero, marquee, numbered work with index, numbered skills and the closing CTA form', async () => {
  for (const [mode, preview] of [['light', false], ['dark', false], ['light', true]] as const) {
    const html = await render(makeDemoPortfolio('studio', mode), preview)
    assert.match(html, /data-template="studio"/)
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assert.match(html, /<nav[^>]*aria-label="Sections"/)
    for (const id of ['about', 'skills', 'experience', 'projects', 'education', 'certifications', 'contact']) assert.ok(html.includes(`<section id="${id}"`), `${id} section missing`)
    assertNoEmptySection(html)
    assert.match(html, /st-marquee/)
    assert.match(html, /@media \(prefers-reduced-motion: reduce\)/)
    assert.match(visible(html), /01[\s\S]*Ledger[\s\S]*02[\s\S]*PortfolioForge/)
    assert.match(html, /Index/)
    assert.match(html, /<blockquote/)
    assert.match(visible(html), /Let’s work together|Let&#x27;s work together|Let's work together/)
    assert.match(html, /<form/)
    // no uploads: placeholder covers and avatar, never a broken image
    assert.match(html, /src="\/demo\/cover-1\.svg"/)
    assert.match(html, /src="\/demo\/avatar-2\.svg"/)
  }
})

test('studio: messy data caps skills at 12 numbered rows, hides junk, uses placeholder covers, drops empty sections', async () => {
  for (const mode of ['light', 'dark'] as const) {
    const html = await render(messy('studio', mode))
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assertNoEmptySection(html)
    for (const junk of JUNK) assert.ok(!visible(html).includes(junk), `junk skill shown: ${junk}`)
    assert.match(visible(html), /\+\s*31\s*more/)
    assert.equal(html.split('<section id="skills"')[1].split('</section>')[0].match(/<li /g)?.length, 12)
    assert.match(html, /src="\/demo\/cover-1\.svg"/)
    assert.match(html, /src="\/demo\/cover-2\.svg"/)
    for (const id of ['experience', 'education', 'certifications', 'contact']) assert.ok(!html.includes(`<section id="${id}"`), `${id} rendered with no data`)
    assert.doesNotMatch(html, /<form/)
  }
})

test('studio: only a name renders one h1, no sections, no marquee, no form', async () => {
  const html = await render(makeDemoPortfolio('studio', 'light', bareData))
  assert.equal(h1Count(html), 1)
  assert.doesNotMatch(html, /<form|<h2|st-marquee"|<section id="(?!hero)/)
})

test('studio: a long single-word name is sized by its length, never broken mid-word', async () => {
  const long = { ...MESSY, personal: { ...MESSY.personal, name: 'Venkataraghavan Subramaniam' } }
  const html = await render(makeDemoPortfolio('studio', 'light', long))
  assert.equal(h1Count(html), 1)
  assert.match(html, /font-size:max\(2\.25rem, min\(10\.5rem, calc\(86cqi \/ 8\.40\)\)\)/)
  assert.doesNotMatch(html, /break-all|break-word/)
})
