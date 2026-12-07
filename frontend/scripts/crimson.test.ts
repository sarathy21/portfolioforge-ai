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

// Only a name: every optional section must disappear rather than render empty.
const MINIMAL: ResumeAnalysis = {
  personal: { name: 'Sam Lee', email: null, phone: null, location: null, linkedin: null, github: null, website: null },
  professional: { headline: null, summary: null },
  skills: [],
  experience: [],
  education: [],
  projects: [],
  certifications: [],
}

async function render(portfolio: Portfolio, preview = false): Promise<string> {
  const { renderToString } = await import('react-dom/server')
  const { createElement } = await import('react')
  const { default: TemplateFactory } = await import('../src/components/portfolio/TemplateFactory')
  return renderToString(createElement(TemplateFactory as React.ComponentType<{ portfolio: Portfolio; preview?: boolean }>, { portfolio, preview }))
}

const OWNER = '94ecee07-db92-433c-853f-0cb5d45e137f'
const IMG = '8b537ac2-4bf9-44e8-b841-89ef6aec33ed'
// Anything that is not exactly a path the upload route returns: other sites, other schemes, other files.
const UNSAFE_IMAGES = [
  'javascript:alert(1)',
  'https://example.com/a.png',
  'data:image/svg+xml,<svg onload=alert(1)>',
  `/api/images/${OWNER}/resume.pdf`,
  `/api/images/${OWNER}/../${IMG}.png`,
  `/api/images/${OWNER}/${IMG}.png?x=1`,
  '/demo/avatar-1.svg" onerror="x',
]

const h1Count =(html: string) => html.match(/<h1[\s>]/g)?.length ?? 0
const visible = (html: string) => html.replace(/<(style|noscript)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')

test('crimson: demo data renders every section, one h1, nav and the contact form (light, dark, preview)', async () => {
  for (const [mode, preview] of [['light', false], ['dark', false], ['light', true]] as const) {
    const html = await render(makeDemoPortfolio('crimson', mode), preview)
    assert.match(html, /data-template="crimson"/)
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assert.match(html, /<nav[^>]*aria-label="Sections"/)
    for (const id of ['hero', 'about', 'skills', 'projects', 'contact']) assert.ok(html.includes(`href="#${id}"`), `nav link to ${id} missing`)
    assert.match(html, /<form/)
    for (const field of ['name', 'email', 'message', 'website']) assert.ok(html.includes(`name="${field}"`), `field ${field} missing`)
    assert.match(html, /aria-live="polite"/)
    assert.match(html, /Got a project in mind\?/)
    // Skill levels from the resume become bars; the level is also written as text.
    assert.match(html, /data-bar=/)
    assert.ok(visible(html).includes('Expert'))
  }
})

test('crimson: minimal data renders without empty sections, nav or form', async () => {
  const html = await render(makeDemoPortfolio('crimson', 'light', MINIMAL))
  assert.equal(h1Count(html), 1)
  assert.ok(html.includes('Sam Lee'))
  assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
  for (const id of ['about', 'skills', 'experience', 'projects', 'education', 'certifications', 'contact']) {
    assert.doesNotMatch(html, new RegExp(`id="${id}"`), `empty section ${id} rendered`)
  }
  assert.doesNotMatch(html, /<nav|<form|<h2|data-bar=/)
  assert.doesNotMatch(html, /href="#(projects|contact)"/, 'button to a missing section')
})

test('crimson: accent defaults to crimson red and follows a custom accent colour', async () => {
  const base = makeDemoPortfolio('crimson')
  assert.match(await render(base), /--portfolio-accent-fill:#e11d2e/)
  const spec = base.content.specification
  const custom = { ...base, content: { ...base.content, specification: { ...spec, theme: { ...spec.theme, custom: { accentColor: '#3b5bdb' } } } } }
  const html = await render(custom)
  assert.match(html, /--portfolio-accent-fill:#3b5bdb/)
  assert.doesNotMatch(html, /#e11d2e/)
  // Other templates keep their named accent.
  assert.doesNotMatch(await render(makeDemoPortfolio('bento')), /#e11d2e/)
})

test('images: uploaded https images are used, placeholders otherwise, unsafe URLs never render', async () => {
  const placeholder = await render(makeDemoPortfolio('crimson'))
  assert.match(placeholder, /src="\/demo\/avatar-1\.svg"/)
  assert.match(placeholder, /src="\/demo\/cover-1\.svg"/)

  const withImages: ResumeAnalysis = {
    ...DEMO_RESUME,
    personal: { ...DEMO_RESUME.personal, heroImage: `/api/images/${OWNER}/${IMG}.webp`, heroImageAlt: 'Priya at her desk' },
    projects: DEMO_RESUME.projects.map((p, i) => (i === 0 ? { ...p, image: `/api/images/${OWNER}/${IMG}.png` } : p)),
  }
  const html = await render(makeDemoPortfolio('crimson', 'light', withImages))
  assert.ok(html.includes(`src="/api/images/${OWNER}/${IMG}.webp"`))
  assert.match(html, /alt="Priya at her desk"/)
  assert.ok(html.includes(`src="/api/images/${OWNER}/${IMG}.png"`))
  assert.doesNotMatch(html, /avatar-1\.svg/)

  for (const bad of UNSAFE_IMAGES) {
    const unsafe = await render(makeDemoPortfolio('crimson', 'light', { ...DEMO_RESUME, personal: { ...DEMO_RESUME.personal, heroImage: bad } }))
    // Every image on the page is placeholder art: nothing from the unsafe value became a src.
    for (const [, src] of unsafe.matchAll(/<img[^>]*\ssrc="([^"]*)"/g)) assert.match(src, /^\/demo\/(avatar|cover)-\d\.svg$/, bad)
    assert.match(unsafe, /avatar-1\.svg/)
  }
})

test('schema: image fields are optional (old portfolios validate) and must be an uploaded image path', async () => {
  const { ResumeAnalysisSchema } = await import('../src/lib/server/services/nemotron.service')
  const { PortfolioSpecificationSchema } = await import('../src/lib/server/schemas/portfolio-specification.schema')
  assert.equal(ResumeAnalysisSchema.safeParse(MINIMAL).success, true, 'portfolio saved before images existed')
  assert.equal(PortfolioSpecificationSchema.parse(makeDemoPortfolio('crimson').content.specification).template, 'crimson')

  const withHero = (heroImage: unknown) => ({ ...DEMO_RESUME, personal: { ...DEMO_RESUME.personal, heroImage } })
  const kept = ResumeAnalysisSchema.parse(withHero(`/api/images/${OWNER}/${IMG}.jpg`))
  assert.equal(kept.personal.heroImage, `/api/images/${OWNER}/${IMG}.jpg`)
  assert.equal(ResumeAnalysisSchema.safeParse(withHero(null)).success, true, 'removing an image')
  for (const bad of UNSAFE_IMAGES) {
    assert.equal(ResumeAnalysisSchema.safeParse(withHero(bad)).success, false, bad)
  }
  const project = { ...DEMO_RESUME.projects[0], image: 'ftp://example.com/a.png' }
  assert.equal(ResumeAnalysisSchema.safeParse({ ...DEMO_RESUME, projects: [project] }).success, false)
})

test('image upload: type is read from the bytes; spoofed, oversized and empty files are rejected', async () => {
  const { MAX_IMAGE_BYTES, sniffImageType, validateImage } = await import('../src/lib/image-upload')
  const pad = (head: number[], size = 64) => Uint8Array.from([...head, ...new Array(size - head.length).fill(0)])
  const png = pad([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const jpeg = pad([0xff, 0xd8, 0xff, 0xe0])
  const webp = pad([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])
  assert.equal(sniffImageType(png), 'png')
  assert.equal(sniffImageType(jpeg), 'jpeg')
  assert.equal(sniffImageType(webp), 'webp')
  assert.deepEqual(validateImage(png), { ok: true, kind: 'png', contentType: 'image/png' })

  // A script, an SVG, a GIF and a PDF, whatever name or MIME type the browser claimed for them.
  const text = (s: string) => new TextEncoder().encode(s)
  for (const spoof of [text('<?php echo 1; ?>'), text('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'), text('GIF89a........'), text('%PDF-1.7 ....'), pad([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x41, 0x56, 0x45])]) {
    assert.deepEqual(validateImage(spoof), { ok: false, status: 415, error: 'Only JPEG, PNG and WebP images are allowed.' })
  }
  assert.deepEqual(validateImage(new Uint8Array(0)), { ok: false, status: 400, error: 'The file is empty.' })
  const big = new Uint8Array(MAX_IMAGE_BYTES + 1)
  big.set([0xff, 0xd8, 0xff])
  const tooBig = validateImage(big)
  assert.equal(!tooBig.ok && tooBig.status, 413)
  assert.match(tooBig.ok ? '' : tooBig.error, /larger than 4 MB/)
  const atLimit = new Uint8Array(MAX_IMAGE_BYTES)
  atLimit.set([0xff, 0xd8, 0xff])
  assert.equal(validateImage(atLimit).ok, true)
})

test('rate limiter: allows up to the limit per key, then blocks until the window passes', async () => {
  const { rateLimit, HOUR_MS } = await import('../src/lib/server/rate-limit')
  const t0 = 1_000_000
  for (let i = 0; i < 5; i++) assert.equal(rateLimit('contact:1.2.3.4:demo', 5, HOUR_MS, t0 + i), true, `hit ${i + 1}`)
  assert.equal(rateLimit('contact:1.2.3.4:demo', 5, HOUR_MS, t0 + 10), false, 'sixth hit in the hour')
  assert.equal(rateLimit('contact:1.2.3.4:other', 5, HOUR_MS, t0 + 10), true, 'another portfolio has its own count')
  assert.equal(rateLimit('contact:5.6.7.8:demo', 5, HOUR_MS, t0 + 10), true, 'another visitor has their own count')
  assert.equal(rateLimit('contact:1.2.3.4:demo', 5, HOUR_MS, t0 + HOUR_MS - 1), false, 'blocked attempts do not extend the window, but it has not passed')
  assert.equal(rateLimit('contact:1.2.3.4:demo', 5, HOUR_MS, t0 + HOUR_MS + 5), true, 'allowed again after an hour')
})

test('contact schema: valid input is trimmed; bad input is rejected; honeypot is flagged', async () => {
  const { ContactSchema, isBot } = await import('../src/lib/contact-schema')
  const ok = { name: '  Asha  ', email: ' asha@example.com ', message: '  Hello, I would like to talk.  ' }
  assert.deepEqual(ContactSchema.parse(ok), { name: 'Asha', email: 'asha@example.com', message: 'Hello, I would like to talk.' })

  const fails = (input: object, field: string) => {
    const r = ContactSchema.safeParse({ ...ok, ...input })
    assert.equal(r.success, false, JSON.stringify(input))
    assert.equal(r.error!.issues[0].path[0], field)
  }
  fails({ message: 'too short' }, 'message')
  fails({ message: 'x'.repeat(2001) }, 'message')
  fails({ email: 'not-an-email' }, 'email')
  fails({ name: '   ' }, 'name')
  fails({ name: 'x'.repeat(101) }, 'name')
  assert.equal(ContactSchema.safeParse(null).success, false)

  assert.equal(isBot(ContactSchema.parse({ ...ok, website: 'http://spam.example' })), true)
  assert.equal(isBot(ContactSchema.parse(ok)), false)
})

test('contact API: validation, honeypot and rate limit answer before the database is touched', async () => {
  const { POST } = await import('../src/app/api/portfolio/[slug]/contact/route')
  const { NextRequest } = await import('next/server')
  const call = (slug: string, body: unknown, ip = '9.9.9.9') =>
    POST(
      new NextRequest(`http://localhost/api/portfolio/${slug}/contact`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      }),
      { params: Promise.resolve({ slug }) }
    )
  const valid = { name: 'Asha', email: 'asha@example.com', message: 'Hello, I would like to talk.' }

  assert.equal((await call('bad slug!', valid)).status, 404)
  const invalid = await call('demo', { ...valid, email: 'nope' })
  assert.equal(invalid.status, 400)
  assert.ok((await invalid.json()).fields.email)
  assert.equal((await call('demo', 'not json')).status, 400)

  // Honeypot: looks like success, and never reaches the rate limiter or the database (none is configured here).
  const bot = await call('demo', { ...valid, website: 'http://spam.example' })
  assert.equal(bot.status, 201)
  assert.deepEqual(await bot.json(), { success: true })

  // With no database configured the insert fails: the visitor gets a friendly 500, never the error text.
  const saved = process.env.DATABASE_URL
  delete process.env.DATABASE_URL
  const originalError = console.error
  console.error = () => {}
  try {
    for (let i = 0; i < 5; i++) {
      const res = await call('demo', valid, '7.7.7.7')
      assert.equal(res.status, 500)
      assert.doesNotMatch(JSON.stringify(await res.json()), /DATABASE_URL/)
    }
    const limited = await call('demo', valid, '7.7.7.7')
    assert.equal(limited.status, 429)
    assert.match((await limited.json()).error, /try again in an hour/)
  } finally {
    console.error = originalError
    if (saved !== undefined) process.env.DATABASE_URL = saved
  }
})

test('recommendation: designers and UI/UX get Crimson; other creative work keeps Studio', async () => {
  const { recommendTemplate, recommendForAnalysis, TEMPLATE_IDS, DEFAULT_TEMPLATE_MODE } = await import('../src/lib/template-ids')
  assert.ok((TEMPLATE_IDS as readonly string[]).includes('crimson'))
  assert.equal(DEFAULT_TEMPLATE_MODE.crimson, 'light')
  assert.equal(recommendTemplate('creative', false, 'Senior UI/UX designer'), 'crimson')
  assert.equal(recommendTemplate('creative', false, 'Content marketing lead'), 'studio')
  assert.equal(recommendTemplate('creative', false), 'studio')
  assert.equal(recommendTemplate('creative', true, 'UI/UX designer'), 'bento', 'early career still wins')
  assert.equal(recommendTemplate('technical', false, 'Engineer who uses Figma'), 'terminal')
  assert.equal(
    recommendForAnalysis({ professional: { headline: 'Product designer', summary: 'UX and branding in Figma.' }, experience: [{ role: 'UX Designer' }], skills: [] }),
    'crimson'
  )
})
