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

async function render(analysis: ResumeAnalysis, mode: 'light' | 'dark' = 'light', preview = false): Promise<string> {
  const { renderToString } = await import('react-dom/server')
  const { createElement } = await import('react')
  const { default: TemplateFactory } = await import('../src/components/portfolio/TemplateFactory')
  const props = { portfolio: makeDemoPortfolio('bento', mode, analysis), preview }
  return renderToString(createElement(TemplateFactory as React.ComponentType<{ portfolio: Portfolio; preview?: boolean }>, props))
}

const h1Count = (html: string) => html.match(/<h1[\s>]/g)?.length ?? 0
const visible = (html: string) => html.replace(/<(style|noscript)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')

test('bento: demo data renders with one h1, nav, stats and the contact form (light, dark, preview)', async () => {
  for (const [mode, preview] of [['light', false], ['dark', false], ['light', true]] as const) {
    const html = await render(DEMO_RESUME, mode, preview)
    assert.equal(h1Count(html), 1)
    assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
    assert.match(html, /<nav[^>]*aria-label="Sections"/)
    for (const id of ['hero', 'skills', 'projects', 'contact']) assert.ok(html.includes(`href="#${id}"`), `nav link to ${id} missing`)
    assert.match(html, /<form/)
    for (const field of ['name', 'email', 'message', 'website']) assert.ok(html.includes(`name="${field}"`), `field ${field} missing`)
    assert.match(html, /aria-live="polite"/)
    // Stats show the real counts in the server HTML (the count-up only runs in the browser).
    assert.ok(visible(html).includes(String(DEMO_RESUME.projects.length)))
  }
})

test('bento: minimal data renders without empty sections, nav, stats or form', async () => {
  const html = await render(MINIMAL)
  assert.equal(h1Count(html), 1)
  assert.ok(html.includes('Sam Lee'))
  assert.doesNotMatch(visible(html), /\bnull\b|\bundefined\b/)
  for (const id of ['about', 'skills', 'experience', 'projects', 'education', 'certifications', 'contact']) {
    assert.doesNotMatch(html, new RegExp(`id="${id}"`), `empty section ${id} rendered`)
  }
  assert.doesNotMatch(html, /<nav|<form|<dl/)
})

test('bento: no contact form when the owner has no email to receive it', async () => {
  const noEmail = await render({ ...DEMO_RESUME, personal: { ...DEMO_RESUME.personal, email: null } })
  assert.match(noEmail, /id="contact"/)
  assert.doesNotMatch(noEmail, /<form/)
})

test('contact schema: valid input is trimmed; short message, bad email and long name are rejected', async () => {
  const { ContactSchema } = await import('../src/lib/contact-schema')
  const ok = { name: '  Asha  ', email: ' asha@example.com ', message: '  Hello, I would like to talk.  ' }
  assert.deepEqual(ContactSchema.parse(ok), { name: 'Asha', email: 'asha@example.com', message: 'Hello, I would like to talk.' })

  const fails = (input: object, field: string) => {
    const r = ContactSchema.safeParse({ ...ok, ...input })
    assert.equal(r.success, false, JSON.stringify(input))
    assert.equal(r.error!.issues[0].path[0], field)
  }
  fails({ message: 'too short' }, 'message')
  fails({ message: '          ' }, 'message')
  fails({ message: 'x'.repeat(2001) }, 'message')
  fails({ email: 'not-an-email' }, 'email')
  fails({ name: '   ' }, 'name')
  fails({ name: 'x'.repeat(101) }, 'name')
  assert.equal(ContactSchema.safeParse({ ...ok, message: 'x'.repeat(2000) }).success, true)
})

test('contact schema: a filled honeypot is flagged as a bot, an empty one is not', async () => {
  const { ContactSchema, isBot } = await import('../src/lib/contact-schema')
  const base = { name: 'Asha', email: 'asha@example.com', message: 'Hello, I would like to talk.' }
  assert.equal(isBot(ContactSchema.parse({ ...base, website: 'http://spam.example' })), true)
  assert.equal(isBot(ContactSchema.parse({ ...base, website: '  ' })), false)
  assert.equal(isBot(ContactSchema.parse(base)), false)
})
