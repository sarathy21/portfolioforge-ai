import assert from 'node:assert/strict'
import Module from 'node:module'
import test from 'node:test'
import type React from 'react'

// Installed before React loads: stub next/font (Next compiler only) and record every <a onClick> the
// templates create during a server render, so the test can "click" them without a DOM.
const clicks: Array<(e: unknown) => void> = []
const rendered = new Set<string>()
const moduleWithLoad = Module as unknown as { _load: (request: string, ...rest: unknown[]) => unknown }
const originalLoad = moduleWithLoad._load
const wrapped = new Map<string, unknown>()
moduleWithLoad._load = function (request: string, ...rest: unknown[]) {
  if (request === 'next/font/google') {
    return new Proxy({}, { get: () => () => ({ className: 'font-stub', variable: 'font-stub-var', style: { fontFamily: 'serif' } }) })
  }
  const mod = originalLoad.call(this, request, ...rest) as Record<string, (...a: unknown[]) => unknown>
  if (request !== 'react/jsx-runtime' && request !== 'react/jsx-dev-runtime') return mod
  if (!wrapped.has(request)) {
    const spy =
      (fn: (...a: unknown[]) => unknown) =>
      (type: unknown, props: { onClick?: (e: unknown) => void } | null, ...a: unknown[]) => {
        if (typeof type === 'function' && type.name) rendered.add(type.name)
        if (type === 'a' && typeof props?.onClick === 'function') clicks.push(props.onClick)
        return fn(type, props, ...a)
      }
    wrapped.set(request, { ...mod, jsx: spy(mod.jsx), jsxs: spy(mod.jsxs), ...(mod.jsxDEV ? { jsxDEV: spy(mod.jsxDEV) } : {}) })
  }
  return wrapped.get(request)
}

async function renderAndClickAll(preview: boolean, templateId: string): Promise<number> {
  const { renderToString } = await import('react-dom/server')
  const { createElement } = await import('react')
  const { default: TemplateFactory } = await import('../src/components/portfolio/TemplateFactory')
  const { makeDemoPortfolio } = await import('../src/lib/demo-portfolio')
  clicks.length = 0
  rendered.clear()
  renderToString(
    createElement(TemplateFactory as React.ComponentType<{ portfolio: unknown; preview?: boolean }>, {
      portfolio: makeDemoPortfolio(templateId),
      preview,
    })
  )

  // Minimal browser globals so the real tracker would run if it were reached.
  const store = () => {
    const m = new Map<string, string>()
    return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
  }
  const win: Record<string, unknown> = { location: { pathname: '/p/demo' }, innerWidth: 1280 }
  win.self = win
  win.top = win
  let calls = 0
  const saved = Object.fromEntries(['window', 'document', 'localStorage', 'sessionStorage', 'fetch'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]))
  const define = (k: string, value: unknown) => Object.defineProperty(globalThis, k, { value, configurable: true, writable: true })
  define('window', win)
  define('document', { referrer: '' })
  define('localStorage', store())
  define('sessionStorage', store())
  define('fetch', async () => {
    calls++
    return new Response('{}')
  })
  try {
    assert.ok(clicks.length > 0, 'template rendered no tracked links')
    for (const click of clicks) click({ preventDefault() {} })
  } finally {
    for (const [k, d] of Object.entries(saved)) {
      if (d) Object.defineProperty(globalThis, k, d)
      else delete (globalThis as Record<string, unknown>)[k]
    }
  }
  return calls
}

test('every template id has gallery info', async () => {
  const { TEMPLATE_IDS, PREMIUM_TEMPLATE_IDS } = await import('../src/lib/template-ids')
  const { PORTFOLIO_TEMPLATES, TEMPLATE_AUDIENCES } = await import('../src/lib/portfolio-templates')
  for (const id of TEMPLATE_IDS) {
    const t = PORTFOLIO_TEMPLATES.find((x) => x.id === id)
    assert.ok(t, `${id} has no PORTFOLIO_TEMPLATES entry`)
    assert.ok(t.name && t.description && t.bestFor && t.wireframe, `${id} is missing text or a sketch`)
    assert.ok(t.audience.length >= 1 && t.audience.length <= 2, `${id} needs 1-2 audience tags`)
    assert.ok(t.audience.every((a) => (TEMPLATE_AUDIENCES as readonly string[]).includes(a)), `${id} has an unknown audience`)
    assert.equal(t.tier, PREMIUM_TEMPLATE_IDS.includes(t.id) ? 'premium' : 'free')
    assert.equal(typeof t.isNew, 'boolean')
  }
  assert.equal(PORTFOLIO_TEMPLATES.length, TEMPLATE_IDS.length, 'gallery lists an id that is not a template')
  assert.equal(PORTFOLIO_TEMPLATES.find((t) => t.id === 'bento')?.isNew, true)
})

test('demo renders in preview mode send no analytics; normal renders do (control)', async () => {
  const { TEMPLATE_IDS } = await import('../src/lib/template-ids')
  // Control: without preview the same clicks reach fetch, so the harness can see tracking.
  assert.ok((await renderAndClickAll(false, 'bento')) > 0, 'control render did not track; the test harness is broken')
  for (const id of TEMPLATE_IDS) {
    assert.equal(await renderAndClickAll(true, id), 0, `${id} preview sent analytics`)
    assert.ok(!rendered.has('AnalyticsProvider'), `${id} preview mounted AnalyticsProvider (page_view)`)
  }
})

test('template preview page: unknown id is not found, known id renders', async () => {
  const { default: Page } = await import('../src/app/dashboard/(main)/templates/[templateId]/page')
  await assert.rejects(
    () => Page({ params: Promise.resolve({ templateId: 'does-not-exist' }) }),
    (e: { digest?: string }) => String(e?.digest).startsWith('NEXT_HTTP_ERROR_FALLBACK;404')
  )
  await assert.rejects(() => Page({ params: Promise.resolve({ templateId: 'modern-developer' }) }), 'legacy ids are not gallery pages')
  const ok = await Page({ params: Promise.resolve({ templateId: 'bento' }) })
  assert.equal((ok.props as { templateId: string }).templateId, 'bento')
})

test('gallery recommendation follows the latest analysed resume', async () => {
  const { recommendForAnalysis } = await import('../src/lib/template-ids')
  const { DEMO_RESUME } = await import('../src/lib/demo-portfolio')
  assert.equal(recommendForAnalysis(DEMO_RESUME), 'nebula')
  assert.equal(recommendForAnalysis({ ...DEMO_RESUME, experience: [] }), 'nebula')
  assert.equal(recommendForAnalysis({ professional: { headline: 'Commerce graduate', summary: null }, experience: [], skills: [] }), 'bento')
  assert.equal(
    recommendForAnalysis({ professional: { headline: 'Brand designer', summary: 'Figma and branding.' }, experience: [{ role: 'Designer' }], skills: [] }),
    'lumina'
  )
  assert.equal(
    recommendForAnalysis({ professional: { headline: 'Content marketing lead', summary: 'SEO and social media.' }, experience: [{ role: 'Marketing Manager' }], skills: [] }),
    'studio'
  )
})
