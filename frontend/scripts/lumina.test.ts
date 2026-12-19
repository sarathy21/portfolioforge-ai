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

const JUNK = ['SOFT SKILLS', 'DEPLOYMENT & HOSTING', 'CERTIFICATIONS & WORKSHOPS', 'ACHIEVEMENTS', 'DECLARATION', 'Signature', 'References available on request', 'Cisco Routing From Systech – 2023 – 2024', 'A very long sentence about extracting analytical insights from data sets']
const REAL = [
  'Figma', 'Adobe XD', 'Sketch', 'Framer', 'Webflow', 'HTML', 'CSS', 'React.js and Next.js', 'TypeScript', 'Tailwind CSS', 'Design Systems', 'Prototyping',
  'Wireframing', 'User Research', 'Usability Testing', 'Accessibility', 'Motion Design', 'SVG Animation', 'Illustrator', 'Photoshop', 'After Effects', 'Blender',
  'Node.js', 'PostgreSQL', 'GraphQL', 'REST APIs', 'Git', 'Docker', 'Vercel', 'Storybook', 'Vitest', 'Playwright', 'SEO', 'Analytics',
  'Brand Identity', 'Typography', 'Color Theory', 'Interaction Design', 'Information Architecture', 'Micro-interactions', 'Responsive Design', 'CSS Grid', 'Flexbox',
]
// 52 total entries (43 real + 9 junk), uncategorised, placeholder project names, no images, no experience.
const MESSY: ResumeAnalysis = {
  personal: { name: 'Kiran Rao', email: null, phone: null, location: null, linkedin: null, github: null, website: null },
  professional: { headline: null, summary: 'Designer and frontend builder crafting accessible web interfaces.' },
  skills: [...REAL.slice(0, 20), ...JUNK, ...REAL.slice(20)].map((name) => ({ name, category: null, proficiency: null })),
  experience: [],
  education: [],
  projects: [
    { name: 'TITLE', description: 'Case study – Minimalist banking mobile application.', technologies: ['Figma'], url: null, github: null },
    { name: 'UNTITLED', description: 'Design system tokens and component library.', technologies: [], url: null, github: null },
  ],
  certifications: [],
}

test('lumina: demo data renders every section, one h1, both menus, services, expertise, journey and contact form (light, dark, preview)', async () => {
  for (const [mode, preview] of [['light', false], ['dark', false], ['light', true]] as const) {
    const html = await render(makeDemoPortfolio('lumina', mode), preview)
    assert.match(html, /data-template="lumina"/)
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assert.match(html, /<nav[^>]*aria-label="Sections"/)
    assert.match(html, /<button[^>]*aria-expanded="false"[^>]*aria-controls="mobile-menu"/)
    assert.match(html, /<nav id="mobile-menu"[^>]*hidden=""/)
    for (const id of ['projects', 'services', 'skills', 'experience', 'contact']) {
      assert.ok(html.includes(`<section id="${id}"`), `${id} section missing`)
    }
    assertNoEmptySection(html)
    assert.match(html, /Selected Work/)
    assert.match(html, /What I Do/)
    assert.match(html, /My Expertise/)
    assert.match(html, /Journey/)
    assert.match(html, /Have a Project in Mind\?/)
    assert.match(html, /<form/)
    assert.match(html, /data-bar=/, 'rated demo skills render as bars')
    assert.match(html, /Hello, I’m/)
    // Nothing invented: no testimonial strip since data has none, no newsletter form.
    assert.doesNotMatch(visible(html), /Newsletter|Happy Clients|James Carter/i)
  }
})

test('lumina: messy real-world data hides junk skills, keeps 12 visible + toggle, drops empty sections and services', async () => {
  for (const mode of ['light', 'dark'] as const) {
    const html = await render(makeDemoPortfolio('lumina', mode, MESSY))
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assertNoEmptySection(html)
    for (const junk of JUNK) assert.ok(!visible(html).includes(junk), `junk skill shown: ${junk}`)
    const [shown, hiddenPart] = html.split('<details')
    assert.match(hiddenPart, /<summary[\s\S]*Show all skills[\s\S]*31[\s\S]*more/)
    assert.equal(shown.split('<section id="skills"')[1].match(/<li /g)?.length, 12, 'twelve skills before the toggle')
    assert.equal(hiddenPart.split('</details>')[0].match(/<li /g)?.length, REAL.length - 12)
    assert.doesNotMatch(html, /data-bar=/, 'no level given, so no bars are invented')
    // Fewer than 3 skill groups -> What I Do (services) is hidden; no experience/education/certs/contact -> hidden.
    for (const id of ['services', 'experience', 'education', 'certifications', 'contact']) {
      assert.ok(!html.includes(`id="${id}"`), `${id} rendered with no data`)
    }
    assert.match(html, /src="\/demo\/avatar-1\.svg"/)
    assert.match(html, /src="\/demo\/cover-1\.svg"/)
    assert.doesNotMatch(html, /<form|Let’s Talk/)
  }
})

test('lumina: only a name renders one h1 and no sections, nav or form', async () => {
  const bare: ResumeAnalysis = {
    ...MESSY,
    professional: { headline: null, summary: null },
    skills: [{ name: 'DECLARATION', category: null, proficiency: null }],
    projects: [],
  }
  const html = await render(makeDemoPortfolio('lumina', 'light', bare))
  assert.equal(h1Count(html), 1)
  assert.doesNotMatch(html, /<form|<h2|<nav|<section id="(?!hero)/)
})

test('lumina: registered as light, free, new designer template; accent defaults to #7c5cff and follows custom theme', async () => {
  const { DEFAULT_TEMPLATE_MODE, TEMPLATE_IDS, recommendTemplate } = await import('../src/lib/template-ids')
  const { PORTFOLIO_TEMPLATES } = await import('../src/lib/portfolio-templates')
  assert.ok((TEMPLATE_IDS as readonly string[]).includes('lumina'))
  assert.equal(DEFAULT_TEMPLATE_MODE.lumina, 'light')
  const meta = PORTFOLIO_TEMPLATES.find((t) => t.id === 'lumina')!
  assert.equal(meta.name, 'Lumina')
  assert.equal(meta.category, 'Designer / Creative')
  assert.equal(meta.tier, 'free')
  assert.equal(meta.isNew, true)
  assert.equal(recommendTemplate('creative', false, 'Web Designer & UI/UX'), 'lumina')

  const base = makeDemoPortfolio('lumina', 'light')
  assert.match(await render(base), /--portfolio-accent-fill:#7c5cff/)
  const custom = {
    ...base,
    content: {
      ...base.content,
      specification: {
        ...base.content.specification,
        theme: { mode: 'light', accent: 'purple', custom: { accentColor: '#0EA5E9', radius: 'large', headingFont: 'fraunces', bodyFont: 'inter' } },
      },
    },
  } as unknown as Portfolio
  const html = await render(custom)
  assert.match(html, /--portfolio-accent-fill:#0ea5e9/)
  assert.match(html, /--portfolio-font-heading:/)
  assert.match(html, /--portfolio-font-body:/)
  assert.match(html, /--portfolio-radius:24px/)
})
