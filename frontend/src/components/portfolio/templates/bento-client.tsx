'use client'

import { useEffect, useRef, useState } from 'react'
import type React from 'react'
import { animate, motion, useInView, useReducedMotion } from 'motion/react'
import { ContactSchema, isBot, type ContactInput } from '@/lib/contact-schema'

// Browser-only parts of the Bento template. The template itself stays a server component.

/** Sets the pointer position (spotlight) and a small tilt as CSS variables the tile's classes read. */
function trackPointer(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== 'mouse') return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  if (!r.width || !r.height) return
  const x = (e.clientX - r.left) / r.width
  const y = (e.clientY - r.top) / r.height
  // offsetWidth, not r.width: previews are scaled with a CSS transform.
  el.style.setProperty('--mx', `${x * el.offsetWidth}px`)
  el.style.setProperty('--my', `${y * el.offsetHeight}px`)
  const tilt = el.offsetWidth > 640 ? 0 : 5 // full-width cards stay flat
  el.style.setProperty('--rx', `${(0.5 - y) * tilt}deg`)
  el.style.setProperty('--ry', `${(x - 0.5) * tilt}deg`)
}

/** Fades and slides its content in the first time it scrolls into view; `i` staggers siblings. */
export function Reveal({
  as = 'div',
  i = 0,
  children,
  ...rest
}: {
  as?: 'div' | 'li' | 'h1' | 'p'
  i?: number
  id?: string
  className?: string
  children: React.ReactNode
}) {
  const reduce = useReducedMotion()
  const Tag = motion[as] as typeof motion.div
  return (
    <Tag
      {...rest}
      data-reveal=""
      // Same initial state with reduced motion (so server and browser markup match); it then shows instantly.
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={reduce ? { duration: 0 } : { duration: 0.5, delay: Math.min(i, 8) * 0.06, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={reduce ? undefined : trackPointer}
    >
      {children}
    </Tag>
  )
}

/** Renders the real number on the server, then counts up to it once when it scrolls into view. */
export function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const reduce = useReducedMotion()
  useEffect(() => {
    const el = ref.current
    if (!inView || reduce || !el) return
    const controls = animate(0, to, { duration: 1, onUpdate: (v) => (el.textContent = String(Math.round(v))) })
    return () => {
      controls.stop()
      el.textContent = String(to)
    }
  }, [inView, reduce, to])
  return <span ref={ref}>{to}</span>
}

/** Sticky section links; the section crossing the upper part of the screen is marked as current. */
export function BentoNav({ items }: { items: Array<{ id: string; label: string }> }) {
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(items[0]?.id)
  const ids = items.map((x) => x.id).join(',')
  useEffect(() => {
    // Scoped to this portfolio: the gallery shows several templates with the same section ids.
    const root = ref.current?.closest('.portfolio-root')
    if (!root) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-25% 0px -65% 0px' }
    )
    for (const id of ids.split(',')) {
      const el = root.querySelector(`#${id}`)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [ids])

  return (
    <nav
      ref={ref}
      aria-label="Sections"
      className="sticky top-0 z-20 border-b border-[color-mix(in_srgb,var(--b-ink)_10%,transparent)] bg-[color-mix(in_srgb,var(--b-page)_82%,transparent)] backdrop-blur-md"
    >
      <ul className="mx-auto flex max-w-[1280px] gap-1 overflow-x-auto px-3 py-2 @min-[40rem]:px-6 @min-[64rem]:px-8">
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? 'location' : undefined}
              className="block rounded-full px-3.5 py-2 text-[14px] font-semibold text-[var(--b-muted)] transition-colors hover:text-[var(--b-ink)] aria-[current=location]:bg-[var(--b-ink)] aria-[current=location]:text-[var(--b-page)]"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

const EMPTY = { name: '', email: '', message: '', website: '' }
type Field = 'name' | 'email' | 'message'
const FIELDS: Array<{ key: Field; label: string; type?: string; autoComplete: string }> = [
  { key: 'name', label: 'Name', autoComplete: 'name' },
  { key: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { key: 'message', label: 'Message', autoComplete: 'off' },
]
const INPUT =
  'w-full rounded-[calc(var(--portfolio-radius,28px)*0.4)] border border-[#ffffff80] bg-[#ffffff14] px-4 py-3 text-[15px] text-inherit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current aria-[invalid=true]:border-[#ffb4b4]'

// shortcut: no contact API yet, so this opens the visitor's own mail app (very long messages may be cut by it).
// Replace the body with a POST to /api/portfolio/[slug]/contact, then clear the form on success.
async function send(mailto: string, d: ContactInput) {
  const body = `${d.message}\n\n${d.name}\n${d.email}`
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a mailto: link, not an internal page
  window.location.href = `${mailto}?subject=${encodeURIComponent(`Portfolio message from ${d.name}`)}&body=${encodeURIComponent(body)}`
}

/** Contact form on the dark contact tile. `mailto` is the owner's public email link; `preview` never sends. */
export function ContactForm({ mailto, preview }: { mailto: string; preview: boolean }) {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const form = useRef<HTMLFormElement>(null)

  function validate(next = values) {
    const parsed = ContactSchema.safeParse(next)
    const found: Partial<Record<Field, string>> = {}
    if (!parsed.success) for (const issue of parsed.error.issues) found[issue.path[0] as Field] ??= issue.message
    return { parsed, found }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const { parsed, found } = validate()
    setErrors(found)
    if (!parsed.success) {
      setStatus({ ok: false, text: 'Please fix the highlighted fields.' })
      form.current?.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus()
      return
    }
    if (preview) return setStatus({ ok: true, text: 'Preview only: nothing was sent.' })
    if (isBot(parsed.data)) return setStatus({ ok: true, text: 'Thanks, your message was sent.' })
    setSending(true)
    try {
      await send(mailto, parsed.data)
      setStatus({ ok: true, text: 'Your mail app should open with the message ready to send.' })
    } catch {
      setStatus({ ok: false, text: 'Could not send your message. Please try again.' })
    } finally {
      setSending(false)
    }
  }

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="mt-6 grid max-w-[640px] gap-4" aria-label="Send a message">
      {FIELDS.map(({ key, label, type, autoComplete }) => {
        const props = {
          id: `contact-${key}`,
          name: key,
          value: values[key],
          required: true,
          autoComplete,
          'aria-invalid': !!errors[key],
          'aria-describedby': errors[key] ? `contact-${key}-error` : undefined,
          className: INPUT,
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setValues({ ...values, [key]: e.target.value }),
          // Inline validation: check a field when the visitor leaves it.
          onBlur: () => setErrors({ ...errors, [key]: values[key] ? validate().found[key] : undefined }),
        }
        return (
          <div key={key}>
            <label htmlFor={props.id} className="mb-1.5 block text-[14px] font-semibold">
              {label}
            </label>
            {key === 'message' ? <textarea rows={5} maxLength={2000} {...props} /> : <input type={type ?? 'text'} maxLength={key === 'name' ? 100 : 254} {...props} />}
            {errors[key] && (
              <p id={`contact-${key}-error`} className="mt-1.5 text-[14px] text-[#ffb4b4]">
                {errors[key]}
              </p>
            )}
          </div>
        )
      })}
      {/* Honeypot: hidden from people and assistive technology; only bots fill it. */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => setValues({ ...values, website: e.target.value })} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={sending}
          className="rounded-[calc(var(--portfolio-radius,28px)*0.5)] bg-[var(--portfolio-accent-fill)] px-5 py-3 text-[15px] font-bold text-[var(--portfolio-on-accent-fill)] disabled:opacity-60"
        >
          {sending ? 'Sending…' : 'Send message'}
        </button>
        <p role="status" aria-live="polite" className={`text-[14px] font-semibold ${status?.ok === false ? 'text-[#ffb4b4]' : ''}`}>
          {status?.text}
        </p>
      </div>
    </form>
  )
}
