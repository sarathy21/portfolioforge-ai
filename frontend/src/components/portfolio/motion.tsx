'use client'

import { useEffect, useRef, useState } from 'react'
import type React from 'react'
import { animate, motion, useInView, useReducedMotion } from 'motion/react'
import { ContactSchema, type ContactInput } from '@/lib/contact-schema'

// Browser-only building blocks shared by templates. Templates themselves stay server components.
// Every animated element carries a data attribute so a <noscript> style can show it without JavaScript.

const EASE = [0.22, 1, 0.36, 1] as const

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
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={reduce ? { duration: 0 } : { duration: 0.55, delay: Math.min(i, 8) * 0.07, ease: EASE }}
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
    const controls = animate(0, to, { duration: 1.1, ease: 'easeOut', onUpdate: (v) => (el.textContent = String(Math.round(v))) })
    return () => {
      controls.stop()
      el.textContent = String(to)
    }
  }, [inView, reduce, to])
  return <span ref={ref}>{to}</span>
}

/** A bar that grows to `percent` when it scrolls into view. Decorative: the level is also written as text. */
export function GrowBar({ percent, className }: { percent: number; className?: string }) {
  const reduce = useReducedMotion()
  const width = `${Math.max(0, Math.min(100, percent))}%`
  return (
    <motion.span
      aria-hidden="true"
      data-bar=""
      className={className}
      style={{ '--bar': width } as React.CSSProperties}
      initial={{ width: 0 }}
      whileInView={{ width }}
      viewport={{ once: true }}
      transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE }}
    />
  )
}

/** Section links; the section crossing the upper part of the screen gets aria-current="location". */
export function SectionNav({
  items,
  className,
  linkClassName,
}: {
  items: Array<{ id: string; label: string }>
  className?: string
  linkClassName?: string
}) {
  const ref = useRef<HTMLUListElement>(null)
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
    <ul ref={ref} className={className}>
      {items.map((item) => (
        <li key={item.id} className="shrink-0">
          <a href={`#${item.id}`} aria-current={active === item.id ? 'location' : undefined} className={linkClassName}>
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

const EMPTY = { name: '', email: '', message: '', website: '' }
type Field = 'name' | 'email' | 'message'
const FIELDS: Array<{ key: Field; label: string; type?: string; autoComplete: string }> = [
  { key: 'name', label: 'Name', autoComplete: 'name' },
  { key: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { key: 'message', label: 'Message', autoComplete: 'off' },
]
// Colours come from the surrounding text colour, so the form works on any template background.
const INPUT =
  'w-full rounded-[calc(var(--portfolio-radius,16px)*0.6)] border border-[color-mix(in_srgb,currentColor_45%,transparent)] bg-transparent px-4 py-3 text-[15px] text-inherit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current aria-[invalid=true]:border-[var(--form-error,#b42318)]'
const ERROR = 'text-[var(--form-error,#b42318)]'

/**
 * Contact form that posts to /api/portfolio/[slug]/contact. In `preview` (editor, gallery) it validates
 * but never sends. The honeypot is checked by the server, which answers a bot exactly like a real send.
 */
export function ContactForm({ slug, preview, buttonClassName }: { slug: string; preview: boolean; buttonClassName?: string }) {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null)
  const form = useRef<HTMLFormElement>(null)

  function validate() {
    const parsed = ContactSchema.safeParse(values)
    const found: Partial<Record<Field, string>> = {}
    if (!parsed.success) for (const issue of parsed.error.issues) found[issue.path[0] as Field] ??= issue.message
    return { parsed, found }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (sending) return
    const { parsed, found } = validate()
    setErrors(found)
    if (!parsed.success) {
      setStatus({ ok: false, text: 'Please fix the highlighted fields.' })
      form.current?.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus()
      return
    }
    if (preview) return setStatus({ ok: true, text: 'Preview only: nothing was sent.' })
    setSending(true)
    setStatus(null)
    try {
      const res = await fetch(`/api/portfolio/${encodeURIComponent(slug)}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data satisfies ContactInput),
      })
      const data: { error?: string; fields?: Partial<Record<Field, string>> } = await res.json().catch(() => ({}))
      if (!res.ok) {
        if (data.fields) setErrors(data.fields)
        return setStatus({ ok: false, text: data.error ?? 'Your message could not be sent. Please try again later.' })
      }
      setValues(EMPTY)
      setStatus({ ok: true, text: 'Thanks, your message was sent.' })
    } catch {
      setStatus({ ok: false, text: 'Your message could not be sent. Check your connection and try again.' })
    } finally {
      setSending(false)
    }
  }

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="grid gap-4" aria-label="Send a message">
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
              <p id={`contact-${key}-error`} className={`mt-1.5 text-[14px] ${ERROR}`}>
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
        <button type="submit" disabled={sending} className={`${buttonClassName ?? ''} disabled:cursor-not-allowed disabled:opacity-60`}>
          {sending ? 'Sending…' : 'Send message'}
        </button>
        <p role="status" aria-live="polite" className={`text-[14px] font-semibold ${status?.ok === false ? ERROR : ''}`}>
          {status?.text}
        </p>
      </div>
    </form>
  )
}

/** Slow up-and-down drift for decoration (the hero glow). Still under reduced motion. */
export function Float({ className, children }: { className?: string; children?: React.ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.div aria-hidden="true" className={className} animate={reduce ? undefined : { y: [0, -16, 0] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}>
      {children}
    </motion.div>
  )
}

/** Menu button with a drop-down list of section links for narrow screens. Escape or choosing a link closes it. */
export function MobileMenu({
  items,
  className,
  buttonClassName,
  panelClassName,
  linkClassName,
}: {
  items: Array<{ id: string; label: string }>
  className?: string
  buttonClassName?: string
  panelClassName?: string
  linkClassName?: string
}) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  return (
    <div
      className={className}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return
        setOpen(false)
        button.current?.focus()
      }}
    >
      <button ref={button} type="button" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)} className={buttonClassName}>
        <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      <nav id="mobile-menu" aria-label="Sections menu" hidden={!open} className={panelClassName}>
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`} onClick={() => setOpen(false)} className={linkClassName}>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
