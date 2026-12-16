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



const messy = (mode: 'light' | 'dark' = 'light') => makeDemoPortfolio('request', mode, MESSY)
const bareData: ResumeAnalysis = { ...MESSY, professional: { headline: null, summary: null }, skills: [{ name: 'DECLARATION', category: null, proficiency: null }], projects: [] }

test('request: demo data renders every chapter in order with one h1, nav, progress bar and contact form (light, dark, preview)', async () => {
  for (const [mode, preview] of [['light', false], ['dark', false], ['light', true]] as const) {
    const html = await render(makeDemoPortfolio('request', mode), preview)
    assert.match(html, /data-template="request"/)
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b|sarathy|Coimbatore/i)
    for (const id of ['about', 'projects', 'skills', 'experience', 'contact']) assert.ok(html.includes(`<section id="${id}"`), `${id} chapter missing`)
    for (const id of ['education', 'certifications']) assert.ok(html.includes(`id="${id}"`), `#${id} deep link missing`)
    assert.ok(!html.includes('id="lab"'), 'there is no Lab chapter: nothing to fill it')
    assert.match(html, /<nav[^>]*aria-label="Primary"/)
    assert.match(html, /<aside[^>]*aria-label="Chapter progress"/)
    assert.match(html, /Chapter 05: Response/)
    const text = visible(html).replace(/\s+/g, ' ')
    assert.match(text, /01 Curiosity → 05 Response/)
    assertNoEmptySection(html)
    assert.match(html, /STATUS 200 OK/)
    assert.match(html, /<form/)
    assert.match(visible(html), /Priya[\s\S]*Sharma/)
    assert.match(text, /branch: work/)
    assert.match(text, /branch: academic/)
    assert.match(text, /branch: credential/)
    // no uploads: the placeholder portrait, never a broken image
    assert.match(html, /src="\/demo\/avatar-1\.svg"/)
  }
})

test('request: messy data keeps real skills in cards of at most 12, drops junk and empty chapters, renumbers the rest', async () => {
  for (const mode of ['light', 'dark'] as const) {
    const html = await render(messy(mode))
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assertNoEmptySection(html)
    for (const junk of JUNK) assert.ok(!visible(html).includes(junk), `junk skill shown: ${junk}`)
    const stack = html.split('<section id="skills"')[1].split('</section>')[0]
    assert.equal(stack.match(/<article/g)?.length, 4, '43 real skills fill four cards of 12')
    for (const id of ['experience', 'contact']) assert.ok(!html.includes(`<section id="${id}"`), `${id} rendered with no data`)
    assert.match(html, /Chapter 03: Build|Chapter 02: Build/)
    assert.doesNotMatch(html, /<form/)
    assert.match(html, /src="\/demo\/cover-1\.svg"/)
  }
})

test('request: only a name renders one h1, no chapters, no nav links and no form', async () => {
  const html = await render(makeDemoPortfolio('request', 'light', bareData))
  assert.equal(h1Count(html), 1)
  assert.doesNotMatch(html, /<form|<h2|<section id="(?!hero)/)
  assert.doesNotMatch(html, /Chapter \d\d:/)
})

test('request: default accent is the original indigo, a custom accent, fonts and radius apply', async () => {
  assert.match(await render(makeDemoPortfolio('request', 'light')), /--portfolio-accent-fill:#3b3bff/)
  const base = makeDemoPortfolio('request', 'light')
  const custom = { ...base, content: { ...base.content, specification: { ...base.content.specification, theme: { mode: 'light', accent: 'purple', custom: { accentColor: '#00B894', radius: 'large', headingFont: 'fraunces', bodyFont: 'inter' } } } } } as unknown as Portfolio
  const html = await render(custom)
  assert.match(html, /--portfolio-accent-fill:#00b894/)
  assert.match(html, /--portfolio-font-heading:/)
  assert.match(html, /--portfolio-font-body:/)
  assert.match(html, /--portfolio-radius:/)
})

test('request: a long single-word name is sized by its length', async () => {
  const long = { ...MESSY, personal: { ...MESSY.personal, name: 'Venkataraghavan Subramaniam' } }
  const html = await render(makeDemoPortfolio('request', 'light', long))
  assert.match(html, /font-size:clamp\(2\.25rem, calc\(46cqi \/ 7\.80\), 6\.25rem\)/)
})
