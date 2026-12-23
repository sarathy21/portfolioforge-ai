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

test('nebula: demo data renders every section, one h1, both menus and the contact form (dark, light, preview)', async () => {
  for (const [mode, preview] of [['dark', false], ['light', false], ['dark', true]] as const) {
    const html = await render(makeDemoPortfolio('nebula', mode), preview)
    assert.match(html, /data-template="nebula"/)
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assert.match(html, /<nav[^>]*aria-label="Sections"/)
    assert.match(html, /<button[^>]*aria-expanded="false"[^>]*aria-controls="mobile-menu"/)
    assert.match(html, /<nav id="mobile-menu"[^>]*hidden=""/)
    for (const id of ['hero', 'about', 'skills', 'projects', 'contact']) assert.ok(html.includes(`href="#${id}"`), `nav link to ${id} missing`)
    for (const id of ['about', 'skills', 'experience', 'projects', 'education', 'certifications', 'contact']) assert.ok(html.includes(`<section id="${id}"`), `${id} section missing`)
    assertNoEmptySection(html)
    assert.match(html, /<form/)
    assert.match(html, /data-bar=/, 'rated demo skills render as bars')
    assert.match(html, /Hi, I’m/)
    // The code card prints the owner's own data and is hidden from assistive technology.
    assert.match(html, /<div aria-hidden="true"[^>]*>[\s\S]*?const<\/span> developer[\s\S]*?Priya Sharma/)
    // Nothing invented: no resume URL means no CV button; no clients, satisfaction or testimonial data exist.
    assert.doesNotMatch(visible(html), /Download CV|Happy Clients|Satisfaction|testimonial/i)
  }
})

test('nebula: messy real-world data renders cleanly: junk skills gone, 12 shown, the rest behind a toggle', async () => {
  for (const mode of ['dark', 'light'] as const) {
    const html = await render(makeDemoPortfolio('nebula', mode, MESSY))
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assertNoEmptySection(html)
    for (const junk of JUNK) assert.ok(!visible(html).includes(junk), `junk skill shown: ${junk}`)
    const [shown, hiddenPart] = html.split('<details')
    assert.match(hiddenPart, /<summary[\s\S]*Show all skills[\s\S]*31[\s\S]*more/)
    assert.equal(shown.split('<section id="skills"')[1].match(/<li /g)?.length, 12, 'twelve skills before the toggle')
    assert.equal(hiddenPart.split('</details>')[0].match(/<li /g)?.length, REAL.length - 12)
    assert.doesNotMatch(html, /data-bar=/, 'no level given, so no bars are invented')
    // No photo and no project images: placeholder art, never a broken image.
    assert.match(html, /src="\/demo\/avatar-1\.svg"/)
    assert.match(html, /src="\/demo\/cover-dark-1\.svg"/)
    assert.match(html, /src="\/demo\/cover-dark-2\.svg"/)
    // No experience, education or certifications: no such sections, and no stat for them.
    for (const id of ['experience', 'education', 'certifications', 'contact']) assert.ok(!html.includes(`id="${id}"`), `${id} rendered with no data`)
    assert.doesNotMatch(visible(html), /Years experience|Certifications/)
    assert.doesNotMatch(html, /<form|Hire Me/)
  }
})

test('nebula: only a name still renders one h1 and no sections, nav or form', async () => {
  const bare: ResumeAnalysis = { ...MESSY, professional: { headline: null, summary: null }, skills: [{ name: 'DECLARATION', category: null, proficiency: null }], projects: [] }
  const html = await render(makeDemoPortfolio('nebula', 'dark', bare))
  assert.equal(h1Count(html), 1)
  assert.doesNotMatch(html, /<nav|<form|<h2|<section id="(?!hero)/)
})

test('nebula: accent defaults to violet, follows a custom accent, and custom fonts and radius apply', async () => {
  assert.match(await render(makeDemoPortfolio('nebula', 'dark')), /--portfolio-accent-fill:#7c5cff/)
  const base = makeDemoPortfolio('nebula', 'dark')
  const custom = { ...base, content: { ...base.content, specification: { ...base.content.specification, theme: { mode: 'dark', accent: 'purple', custom: { accentColor: '#00B894', radius: 'none', headingFont: 'playfair-display' } } } } } as unknown as Portfolio
  const html = await render(custom)
  assert.match(html, /--portfolio-accent-fill:#00b894/)
  assert.doesNotMatch(html, /#7c5cff/i, 'no hard-coded violet left once the accent changes')
  assert.match(html, /--portfolio-radius:/)
  assert.match(html, /--portfolio-font-heading:/)
})

test('skills: isRealSkill and pickSkills drop debris, keep real ALL-CAPS skills, and put rated skills first', async () => {
  const { isRealSkill, pickSkills, techBadge } = await import('../src/components/portfolio/shared')
  for (const junk of JUNK) assert.equal(isRealSkill(junk), false, junk)
  for (const real of [...REAL, 'AWS', 'SQL', 'C++', 'C#', 'R&D', 'CI/CD', 'REST API']) assert.equal(isRealSkill(real), true, real)
  assert.equal(isRealSkill('x'.repeat(41)), false)
  assert.equal(isRealSkill('x'.repeat(40)), true)

  const skills = MESSY.skills.map((s) => ({ name: s.name, proficiency: s.name === 'Linux' ? 'Advanced' : null }))
  const { top, rest } = pickSkills(skills)
  assert.equal(top.length, 12)
  assert.equal(top[0].name, 'Linux', 'a skill with a level comes first')
  assert.deepEqual(top.slice(1).map((s) => s.name), REAL.slice(0, 11), 'then resume order')
  assert.equal(top.length + rest.length, REAL.length)
  assert.deepEqual(pickSkills(skills.slice(0, 3)), { top: skills.slice(0, 3), rest: [] })
  assert.deepEqual(pickSkills([]), { top: [], rest: [] })

  assert.equal(techBadge('JavaScript').label, 'JS')
  assert.equal(techBadge('TypeScript').label, 'TS')
  assert.equal(techBadge('React').label, 'Re')
  assert.equal(techBadge('HTML').label, 'HT')
  assert.deepEqual(techBadge('React'), techBadge('React'), 'stable colour')
  const { hue } = techBadge('PostgreSQL')
  assert.ok(Number.isInteger(hue) && hue >= 0 && hue < 360)
})

test('recommendation: developers, engineers and CS/MCA students and freshers get Nebula', async () => {
  const { recommendTemplate, recommendForAnalysis, TEMPLATE_IDS, DEFAULT_TEMPLATE_MODE } = await import('../src/lib/template-ids')
  const { PORTFOLIO_TEMPLATES } = await import('../src/lib/portfolio-templates')
  assert.ok((TEMPLATE_IDS as readonly string[]).includes('nebula'))
  assert.equal(DEFAULT_TEMPLATE_MODE.nebula, 'dark')
  const meta = PORTFOLIO_TEMPLATES.find((t) => t.id === 'nebula')!
  assert.deepEqual([meta.name, meta.category, meta.tier, meta.isNew], ['Nebula', 'Developer', 'premium', true])

  assert.equal(recommendTemplate('technical', false, 'Senior software engineer'), 'nebula')
  assert.equal(recommendTemplate('technical', true, 'MCA student, Python and SQL'), 'nebula')
  assert.equal(recommendTemplate('technical', true, 'B.Tech Computer Science fresher'), 'nebula')
  assert.equal(recommendTemplate('technical', true, 'B.E. Mechanical, wants to be a site supervisor'), 'bento')
  assert.equal(recommendTemplate('technical', true, ''), 'bento', 'a fresher with no technical signal keeps Bento')
  assert.equal(recommendTemplate('technical', false, 'Network administrator'), 'terminal')
  assert.equal(recommendTemplate('professional', true, 'MBA fresher'), 'bento')
  assert.equal(recommendTemplate('creative', false, 'UI/UX designer who knows React'), 'lumina')
  assert.equal(recommendForAnalysis(DEMO_RESUME), 'nebula')
  assert.equal(recommendForAnalysis(MESSY), 'nebula')
})
