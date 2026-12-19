import assert from 'node:assert/strict'
import Module from 'node:module'
import test from 'node:test'
import type React from 'react'
import type { Portfolio, ResumeAnalysis } from '../src/types/portfolio'
import { makeDemoPortfolio } from '../src/lib/demo-portfolio'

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



const messy = (mode: 'light' | 'dark' = 'dark') => makeDemoPortfolio('prestige', mode, MESSY)
const bareData: ResumeAnalysis = { ...MESSY, professional: { headline: null, summary: null }, skills: [{ name: 'DECLARATION', category: null, proficiency: null }], projects: [] }

test('prestige: demo data renders every section, one h1, nav, stats and the contact form (dark, light, preview)', async () => {
  for (const [mode, preview] of [['dark', false], ['light', false], ['dark', true]] as const) {
    const html = await render(makeDemoPortfolio('prestige', mode), preview)
    assert.match(html, /data-template="prestige"/)
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assert.match(html, /<nav[^>]*aria-label="Sections"/)
    assert.match(html, /<button[^>]*aria-expanded="false"[^>]*aria-controls="mobile-menu"/)
    for (const id of ['about', 'projects', 'skills', 'experience', 'education', 'certifications', 'contact']) assert.ok(html.includes(`<section id="${id}"`), `${id} section missing`)
    assertNoEmptySection(html)
    assert.match(html, /<form/)
    assert.match(visible(html), /Years of experience/)
    assert.match(html, /data-bar=/, 'rated demo skills render a level bar')
    assert.match(html, /src="\/demo\/avatar-1\.svg"/)
    assert.match(html, mode === 'dark' ? /src="\/demo\/cover-dark-1\.svg"/ : /src="\/demo\/cover-1\.svg"/)
  }
})

test('prestige: messy data shows real skills in cards of at most 12, no junk, no invented numbers, drops empty sections', async () => {
  for (const mode of ['dark', 'light'] as const) {
    const html = await render(messy(mode))
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assertNoEmptySection(html)
    for (const junk of JUNK) assert.ok(!visible(html).includes(junk), `junk skill shown: ${junk}`)
    const skills = html.split('<section id="skills"')[1].split('</section>')[0]
    assert.equal(skills.match(/<h3/g)?.length, 4, '43 real skills fill four cards')
    assert.doesNotMatch(visible(html), /Years of experience|Credentials/, 'no experience or credentials: no such numbers')
    assert.doesNotMatch(html, /data-bar=/, 'no level given, so no bars are invented')
    for (const id of ['experience', 'education', 'certifications', 'contact']) assert.ok(!html.includes(`<section id="${id}"`), `${id} rendered with no data`)
    assert.doesNotMatch(html, /<form/)
  }
})

test('prestige: only a name renders one h1, no sections, no form', async () => {
  const html = await render(makeDemoPortfolio('prestige', 'dark', bareData))
  assert.equal(h1Count(html), 1)
  assert.doesNotMatch(html, /<form|<h2|<section id="(?!hero)/)
})

test('prestige: defaults to dark gold, follows a custom accent, fonts and radius', async () => {
  assert.match(await render(makeDemoPortfolio('prestige', 'dark')), /--portfolio-accent-fill:#d4b25f/)
  assert.match(await render(makeDemoPortfolio('prestige', 'light')), /--portfolio-accent-fill:#7d5f18/)
  const base = makeDemoPortfolio('prestige', 'dark')
  const custom = { ...base, content: { ...base.content, specification: { ...base.content.specification, theme: { mode: 'dark', accent: 'purple', custom: { accentColor: '#00B894', radius: 'large', headingFont: 'playfair-display', bodyFont: 'inter' } } } } } as unknown as Portfolio
  const html = await render(custom)
  assert.match(html, /--portfolio-accent-fill:#00b894/)
  assert.match(html, /--portfolio-font-heading:/)
  assert.match(html, /--portfolio-font-body:/)
  assert.match(html, /--portfolio-radius:/)
})

test('prestige: a long single-word name is sized by its length', async () => {
  const long = { ...MESSY, personal: { ...MESSY.personal, name: 'Venkataraghavan Subramaniam' } }
  const html = await render(makeDemoPortfolio('prestige', 'dark', long))
  assert.match(html, /font-size:clamp\(2\.5rem, calc\(50cqi \/ 7\.50\), 7rem\)/)
})
