import assert from 'node:assert/strict'
import Module from 'node:module'
import test from 'node:test'
import type React from 'react'
import type { Portfolio, PortfolioSpecification, ResumeAnalysis, SectionId } from '../src/types/portfolio'

// next/font/google only works inside the Next.js compiler; stub it so templates render under tsx.
const moduleWithLoad = Module as unknown as { _load: (request: string, ...rest: unknown[]) => unknown }
const originalLoad = moduleWithLoad._load
moduleWithLoad._load = function (request: string, ...rest: unknown[]) {
  if (request === 'next/font/google') {
    return new Proxy({}, { get: () => () => ({ className: 'font-stub', variable: 'font-stub-var', style: { fontFamily: 'serif' } }) })
  }
  return originalLoad.call(this, request, ...rest)
}

const SECTION_IDS: SectionId[] = ['hero', 'about', 'skills', 'experience', 'projects', 'education', 'certifications', 'contact']
const TEMPLATES = ['terminal', 'executive', 'studio', 'scholar', 'spark', 'bento'] as const

const FULL: ResumeAnalysis = {
  personal: {
    name: 'Priya Sharma',
    email: 'priya@example.com',
    phone: '+91 98765 43210',
    location: 'Chennai, India',
    linkedin: 'linkedin.com/in/priyasharma',
    github: 'https://github.com/priyasharma',
    website: 'https://priya-sharma-portfolio-with-a-very-long-domain-name.example.com/work/selected',
  },
  professional: {
    headline: 'Full-stack engineer',
    summary: 'Engineer who builds reliable web products with TypeScript and PostgreSQL.',
  },
  skills: [
    { name: 'TypeScript', category: 'Languages', proficiency: null },
    { name: 'Python', category: 'Languages', proficiency: null },
    { name: 'React', category: 'Frontend', proficiency: null },
    { name: 'PostgreSQL', category: 'Data', proficiency: null },
  ],
  experience: [
    {
      company: 'Acme Technologies',
      role: 'Software Engineer',
      location: 'Bengaluru',
      startDate: 'Jun 2023',
      endDate: 'Present',
      description: 'Owns the billing platform.',
      achievements: ['Cut API latency by 30%', 'Led the migration to PostgreSQL'],
    },
  ],
  education: [
    { institution: 'Anna University', degree: 'B.Tech', field: 'Computer Science', startDate: '2019', endDate: '2023' },
  ],
  projects: [
    { name: 'Ledger', description: 'Double-entry bookkeeping API.', technologies: ['Go', 'PostgreSQL'], url: null, github: 'https://github.com/priyasharma/ledger' },
    { name: 'PortfolioForge', description: 'Resume to portfolio builder.', technologies: ['Next.js'], url: 'https://example.com', github: null },
    { name: 'Weather CLI', description: null, technologies: [], url: 'javascript:alert(1)', github: null },
  ],
  certifications: [
    { name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', date: '2024', credentialUrl: 'https://aws.example.com/cred/1' },
  ],
}

// Fresher with no experience, certifications or links; includes the literal string "null" the AI sometimes returns.
const SPARSE: ResumeAnalysis = {
  personal: { name: 'Arjun K', email: 'arjun@example.com', phone: null, location: 'null', linkedin: null, github: null, website: null },
  professional: { headline: null, summary: null },
  skills: [{ name: 'Java', category: null, proficiency: null }, { name: 'HTML', category: null, proficiency: null }],
  experience: [],
  education: [{ institution: 'PSG College of Technology', degree: 'B.E.', field: null, startDate: null, endDate: '2025' }],
  projects: [{ name: 'Library App', description: 'Tracks book loans.', technologies: ['Java'], url: null, github: null }],
  certifications: [],
}

function makePortfolio(template: string, analysis: ResumeAnalysis, mode: 'light' | 'dark' = 'light'): Portfolio {
  const specification = {
    candidateType: 'fresher',
    template,
    theme: { mode, accent: 'purple' },
    sections: SECTION_IDS.map((id, i) => ({ id, enabled: true, priority: i + 1 })),
    featuredProjects: analysis.projects.slice(0, 1).map((p) => p.name),
    layout: { hero: 'split', skills: 'grouped', projects: 'featured', education: 'timeline' },
  } as unknown as PortfolioSpecification
  return {
    id: '00000000-0000-0000-0000-000000000001',
    user_id: 'user',
    slug: 'test',
    template: template as Portfolio['template'],
    content: { specification, resumeAnalysis: analysis },
    is_published: true,
  }
}

async function render(portfolio: Portfolio): Promise<string> {
  const { renderToString } = await import('react-dom/server')
  const { createElement } = await import('react')
  const { default: TemplateFactory } = await import('../src/components/portfolio/TemplateFactory')
  return renderToString(createElement(TemplateFactory as React.ComponentType<{ portfolio: Portfolio }>, { portfolio }))
}

function assertClean(html: string, name: string) {
  assert.ok(html.includes(name), `name "${name}" missing`)
  assert.equal(html.match(/<h1[\s>]/g)?.length ?? 0, 1, 'expected exactly one <h1>')
  const visibleText = html.replace(/<[^>]+>/g, ' ')
  assert.doesNotMatch(visibleText, /\bnull\b|\bundefined\b/, 'rendered "null" or "undefined"')
  assert.doesNotMatch(html, /href="javascript:/i, 'unsafe link rendered')
  assert.doesNotMatch(html, /href=""/, 'empty link rendered')
}

for (const template of TEMPLATES) {
  test(`${template}: full resume renders every enabled section in both modes`, async () => {
    for (const mode of ['light', 'dark'] as const) {
      const html = await render(makePortfolio(template, FULL, mode))
      assertClean(html, 'Priya Sharma')
      assert.match(html, new RegExp(`data-template="${template}"`))
      for (const id of SECTION_IDS) assert.match(html, new RegExp(`id="${id}"`), `section ${id} missing`)
      assert.ok(html.includes('https://www.linkedin.com/in/priyasharma') || html.includes('https://linkedin.com/in/priyasharma'), 'linkedin link missing')
    }
  })

  test(`${template}: sparse fresher resume renders without empty sections`, async () => {
    const html = await render(makePortfolio(template, SPARSE))
    assertClean(html, 'Arjun K')
    for (const id of ['experience', 'certifications', 'about'] as const) {
      assert.doesNotMatch(html, new RegExp(`id="${id}"`), `empty section ${id} rendered`)
    }
    assert.match(html, /id="education"/)
    assert.match(html, /id="projects"/)
  })
}

test('portfolios stored with a legacy id render with the replacement template', async () => {
  const html = await render(makePortfolio('minimal', FULL))
  assert.match(html, /data-template="studio"/)
  const unknown = await render(makePortfolio('does-not-exist', FULL))
  assert.match(unknown, /data-template="terminal"/)
})

test('schema maps legacy and unknown template ids', async () => {
  const { PortfolioSpecificationSchema } = await import('../src/lib/server/schemas/portfolio-specification.schema')
  const base = makePortfolio('professional', FULL).content.specification
  assert.equal(PortfolioSpecificationSchema.parse(base).template, 'executive')
  assert.equal(PortfolioSpecificationSchema.parse({ ...base, template: 'modern-developer' }).template, 'terminal')
  assert.equal(PortfolioSpecificationSchema.parse({ ...base, template: 'minimal' }).template, 'studio')
  assert.equal(PortfolioSpecificationSchema.parse({ ...base, template: 'spark' }).template, 'spark')
  assert.equal(PortfolioSpecificationSchema.parse({ ...base, template: 'nope' }).template, 'terminal')
})

test('fallback designer picks a template by career stage and field', async () => {
  const { designPortfolio } = await import('../src/lib/server/services/portfolio-designer.service')
  const { setNvidiaClientForTest, setGroqClientForTest } = await import('../src/lib/server/services/ai-client')
  const failing = { chat: { completions: { create: async () => { throw Object.assign(new Error('down'), { status: 401 }) } } } }
  setNvidiaClientForTest(failing)
  setGroqClientForTest(failing)
  try {
    const fresher = await designPortfolio(SPARSE)
    assert.equal(fresher.template, 'bento')
    assert.equal(fresher.theme.mode, 'light')

    const tech = await designPortfolio(FULL)
    assert.equal(tech.template, 'terminal')
    assert.equal(tech.theme.mode, 'dark')

    const academic = await designPortfolio({ ...FULL, experience: [{ ...FULL.experience[0], role: 'Research Assistant' }] })
    assert.equal(academic.template, 'scholar')

    const designer = await designPortfolio({
      ...FULL,
      professional: { headline: 'Brand designer', summary: 'Designer working in Figma on brand and marketing campaigns.' },
      skills: [{ name: 'Figma', category: null, proficiency: null }, { name: 'Illustrator', category: null, proficiency: null }],
      experience: [{ ...FULL.experience[0], role: 'Visual Designer' }],
    })
    assert.equal(designer.template, 'studio')

    const business = await designPortfolio({
      ...FULL,
      professional: { headline: 'Financial analyst', summary: 'MBA in finance with consulting and sales experience.' },
      skills: [{ name: 'Excel', category: null, proficiency: null }],
      experience: [{ ...FULL.experience[0], role: 'Business Analyst' }],
    })
    assert.equal(business.template, 'executive')

    assert.equal((await designPortfolio(FULL, { direction: 'creative' })).template, 'studio')
    assert.equal((await designPortfolio(FULL, { template: 'scholar' })).template, 'scholar')
  } finally {
    setNvidiaClientForTest(null)
    setGroqClientForTest(null)
  }
})

test('template helpers stay callable from server components (public /p/[slug] page)', async () => {
  const { readFileSync } = await import('node:fs')
  // Templates render on the server; a 'use client' module here makes preparePortfolio() throw at runtime.
  const source = readFileSync('src/components/portfolio/shared.ts', 'utf8')
  assert.doesNotMatch(source, /^\s*['"]use client['"]/)
})

test('scholar does not double full stops after abbreviations', async () => {
  const html = await render(makePortfolio('scholar', SPARSE))
  assert.ok(html.includes('B.E.'))
  assert.doesNotMatch(html.replace(/<[^>]+>/g, ''), /\.\./)
})

test('regenerate keeps the current mode; new portfolios get the template default', async () => {
  const { designPortfolio } = await import('../src/lib/server/services/portfolio-designer.service')
  const { setNvidiaClientForTest, setGroqClientForTest } = await import('../src/lib/server/services/ai-client')
  const aiSpec = {
    candidateType: 'experienced',
    template: 'terminal',
    theme: { mode: 'dark', accent: 'blue' },
    sections: SECTION_IDS.map((id, i) => ({ id, enabled: true, priority: i + 1 })),
    featuredProjects: [],
    layout: { hero: 'split', skills: 'grouped', projects: 'grid', education: 'timeline' },
  }
  const ok = {
    chat: {
      completions: {
        create: async () => ({
          id: 'x', object: 'chat.completion' as const, created: 0, model: 'm',
          choices: [{ index: 0, finish_reason: 'tool_calls' as const, logprobs: null, message: {
            role: 'assistant' as const, content: null, refusal: null,
            tool_calls: [{ id: 'c', type: 'function' as const, function: { name: 'design_portfolio', arguments: JSON.stringify(aiSpec) } }],
          } }],
        }),
      },
    },
  }
  const failing = { chat: { completions: { create: async () => { throw Object.assign(new Error('down'), { status: 401 }) } } } }
  try {
    // AI path
    setNvidiaClientForTest(ok)
    assert.equal((await designPortfolio(FULL)).theme.mode, 'dark', 'new terminal portfolio starts dark')
    assert.equal((await designPortfolio(FULL, { mode: 'light' })).theme.mode, 'light', 'regenerate keeps light')

    // Deterministic fallback path
    setNvidiaClientForTest(failing)
    setGroqClientForTest(failing)
    const kept = await designPortfolio(FULL, { mode: 'light' })
    assert.equal(kept.template, 'terminal')
    assert.equal(kept.theme.mode, 'light')
    assert.equal((await designPortfolio(SPARSE, { mode: 'dark' })).theme.mode, 'dark')
  } finally {
    setNvidiaClientForTest(null)
    setGroqClientForTest(null)
  }
})

test('theme.custom: unsafe values are rejected by the schema; valid ones render', async () => {
  const { PortfolioSpecificationSchema } = await import('../src/lib/server/schemas/portfolio-specification.schema')
  const base = makePortfolio('bento', FULL)
  const spec = base.content.specification
  const withCustom = (custom: unknown) => ({ ...spec, theme: { ...spec.theme, custom } })

  for (const bad of [
    { accentColor: 'red;}body{display:none' },
    { accentColor: '#fff' },
    { surface: 'url(javascript:alert(1))' },
    { headingFont: 'Comic Sans' },
    { radius: 'huge' },
    { accentColor: '#3b5bdb', extra: 'x' },
  ]) {
    assert.equal(PortfolioSpecificationSchema.safeParse(withCustom(bad)).success, false, JSON.stringify(bad))
  }
  // Old portfolios without custom still validate.
  assert.equal(PortfolioSpecificationSchema.safeParse(spec).success, true)

  const good = PortfolioSpecificationSchema.parse(withCustom({ accentColor: '#3B5BDB', headingFont: 'fraunces', radius: 'small' }))
  const html = await render({ ...base, content: { ...base.content, specification: good } })
  assertClean(html, 'Priya Sharma')
  assert.match(html, /--portfolio-accent-fill:#3b5bdb/)
  assert.match(html, /--portfolio-font-heading:var\(--font-fraunces\)/)
  assert.match(html, /--portfolio-radius:6px/)

  // A stored bad value that bypassed the schema still never reaches a style.
  const raw = await render({ ...base, content: { ...base.content, specification: withCustom({ accentColor: 'red;}body{display:none' }) as PortfolioSpecification } })
  assert.doesNotMatch(raw, /display:none/)
})

test('theme.custom: a dark background switches text to light and keeps 4.5:1 contrast', async () => {
  const { resolveTheme, contrastRatio } = await import('../src/lib/theme-custom')
  const { mode, vars } = resolveTheme('light', '#7e22ce', { surface: '#101820', accentColor: '#1d1d1d' }, undefined)
  assert.equal(mode, 'dark')
  assert.ok(contrastRatio(vars['--portfolio-ink'], '#101820') >= 4.5)
  assert.ok(contrastRatio(vars['--portfolio-muted'], '#101820') >= 4.5)
  assert.ok(contrastRatio(vars['--portfolio-accent'], '#101820') >= 4.5, 'dark accent lifted for text use')
  assert.ok(contrastRatio(vars['--portfolio-on-accent-fill'], vars['--portfolio-accent-fill']) >= 4.5)
  const html = await render({
    ...makePortfolio('bento', FULL),
    content: {
      ...makePortfolio('bento', FULL).content,
      specification: { ...makePortfolio('bento', FULL).content.specification, theme: { mode: 'light', accent: 'purple', custom: { surface: '#101820' } } } as PortfolioSpecification,
    },
  })
  assert.match(html, /data-mode="dark"/)
})

test('bento packs first-screen tiles with no holes at 4 and 2 columns', async () => {
  const { packTiles } = await import('../src/components/portfolio/templates/BentoTemplate')
  const cases: Array<Array<1 | 2>> = [[1, 1, 2, 2, 1, 1], [2, 2, 1, 1], [1], [2], [1, 2, 1], [2, 1, 1, 1, 2, 1], [1, 1, 1, 1, 1]]
  for (const widths of cases) {
    const { order, span4, span2 } = packTiles(widths)
    assert.deepEqual([...order].sort(), widths.map((_, i) => i), 'every tile placed once')
    // 4 columns: two rows of 2 beside the intro, then rows of 4.
    let row = 0
    let fill = 0
    for (const s of span4) {
      const cap = row < 2 ? 2 : 4
      fill += s
      assert.ok(fill <= cap, `row overflow ${JSON.stringify(widths)}`)
      if (fill === cap) { row++; fill = 0 }
    }
    assert.equal(fill, 0, `last 4-col row has a hole ${JSON.stringify(widths)}`)
    assert.equal(span2.reduce((a, b) => a + b, 0) % 2, 0, `2-col hole ${JSON.stringify(widths)}`)
    let f2 = 0
    for (const s of span2) { f2 += s; assert.ok(f2 <= 2); if (f2 === 2) f2 = 0 }
  }
})

test('bento shows an availability badge only when the resume says so', async () => {
  const { availability } = await import('../src/components/portfolio/templates/BentoTemplate')
  assert.equal(availability(null, 'Final-year student looking for internships in web development.'), 'Looking for internships in web development')
  assert.equal(availability('Open to work', null), 'Open to work')
  assert.equal(availability('Full-stack engineer', 'Builds reliable web products.'), null)
  assert.doesNotMatch(await render(makePortfolio('bento', FULL)), /Looking for|Open to/)
  const seeking = await render(makePortfolio('bento', { ...SPARSE, professional: { headline: null, summary: 'Seeking a graduate role.' } }))
  assert.match(seeking, /Seeking a graduate role/)
})
