'use client'

import { useEffect, useState } from 'react'
import type React from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowUpRight, Check, Copy, Menu, X } from 'lucide-react'

// Browser-only parts of the Request template: the floating pill nav, the chapter progress bar, the hero motion,
// the lime highlighter and the copy-email button. All of them show their final state without JavaScript.

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1]

export interface Chapter {
  id: string
  number: string
  label: string
}

/** Sharp lime highlighter block that sweeps in behind a word. */
export function LimeHighlight({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const reduce = useReducedMotion()
  return (
    <span className="relative inline-block px-[0.22em] align-baseline">
      <motion.span
        aria-hidden="true"
        initial={reduce ? { scaleX: 1 } : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: reduce ? 0 : 0.48, delay: reduce ? 0 : delay, ease: EASE_OUT_EXPO }}
        className="absolute inset-x-0 inset-y-[0.06em] z-0 origin-left bg-[#D6F25B]"
      />
      <span className="relative z-10 text-[#0E1330]">{children}</span>
    </span>
  )
}

/** Viewport reveal for bento items. */
export function BentoReveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div
      data-reveal=""
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.55, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/** Entrance animation for the hero; the hero is visible at once under reduced motion. */
export function HeroIn({ children, delay = 0, y = 14, className }: { children: React.ReactNode; delay?: number; y?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      data-reveal=""
      initial={reduce ? false : { opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/** The lime highlighter behind the last word of the hero headline. */
export function HeroHighlight({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <span className="relative -mx-1 inline-block px-1.5">
      <motion.span
        aria-hidden="true"
        initial={reduce ? { scaleX: 1 } : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: reduce ? 0 : 0.55, delay: reduce ? 0 : 0.32, ease: EASE_OUT_EXPO }}
        className="absolute inset-x-0 bottom-1.5 -z-0 h-[42%] origin-left bg-[#D6F25B] md:bottom-2.5"
      />
      <span className="relative z-10">{children}</span>
    </span>
  )
}

/** A hero chip or badge that gently floats up and down. */
export function Float({ className, seconds, delay = 0, amount = 6, children }: { className: string; seconds: number; delay?: number; amount?: number; children: React.ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      animate={reduce ? undefined : { y: [0, -amount, 0] }}
      transition={{ duration: seconds, repeat: Infinity, ease: 'easeInOut', delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/** Slowly rotating ring of text around the dark badge. */
export function Ring({ text }: { text: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.svg
      viewBox="0 0 100 100"
      className="h-full w-full p-1"
      aria-hidden="true"
      animate={reduce ? undefined : { rotate: 360 }}
      transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
    >
      <defs>
        <path id="request-badge-circle" d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
      </defs>
      <text fill="#D6F25B" fontSize="10.2" fontFamily="var(--r-mono)" letterSpacing="2.2">
        <textPath href="#request-badge-circle">{text}</textPath>
      </text>
    </motion.svg>
  )
}

export function ScrollLink({ to, className, children, arrow }: { to: string; className: string; children: React.ReactNode; arrow?: 'down' | 'up' }) {
  const reduce = useReducedMotion()
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(e) => {
        // Scoped to this portfolio: gallery pages hold several templates with the same ids.
        const root = (e.currentTarget as HTMLElement | null)?.closest('.portfolio-root')
        const target = root?.querySelector<HTMLElement>(`#${to}`)
        if (target) {
          e.preventDefault()
          target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
        }
      }}
    >
      {children}
      {arrow === 'down' && <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />}
      {arrow === 'up' && <ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
    </a>
  )
}

/** Floating pill navigation with a mobile drawer. `chapters` is the list of chapters this portfolio has. */
export function RequestNav({ brand, chapters, cta }: { brand: string; chapters: Chapter[]; cta: { href: string; label: string } | null }) {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const ids = chapters.map((c) => c.id).join(',')
  useEffect(() => {
    const root = document.querySelector('.request-nav-anchor')?.closest('.portfolio-root')
    if (!root) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(ids.split(',').indexOf(e.target.id))
      },
      { rootMargin: '-25% 0px -65% 0px' }
    )
    for (const id of ids.split(',')) {
      const el = root.querySelector(`#${id}`)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [ids])

  const link = (c: Chapter, i: number) => {
    const current = i === active
    return { current, href: `#${c.id}`, i }
  }

  return (
    // Sticky with no height: the pill floats over the top of the page without pushing content down.
    <header className="request-nav-anchor sticky top-3 z-50 h-0 px-4 md:top-4">
      <div className="mx-auto max-w-5xl">
        <nav aria-label="Primary" className="flex items-center justify-between gap-3 rounded-full border border-[var(--r-line)] bg-[color-mix(in_srgb,var(--r-surface)_95%,transparent)] px-4 py-2 shadow-[0_8px_28px_rgba(14,19,48,0.06)] backdrop-blur-sm md:px-5 md:py-2.5">
          <a href="#hero" onClick={() => setOpen(false)} className="inline-flex shrink-0 items-center gap-2 rounded-full pl-1 font-[family-name:var(--r-display)] text-base font-semibold tracking-[-0.02em] text-[var(--r-ink)] transition-colors hover:text-[var(--r-primary-text)] md:text-lg">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#12A064]" />
            <span className="max-w-[10rem] truncate md:max-w-[14rem]">{brand}</span>
          </a>

          {chapters.length > 1 && (
            <div className="hidden items-center gap-1 md:flex">
              {chapters.map((c, i) => {
                const l = link(c, i)
                return (
                  <a
                    key={c.id}
                    href={l.href}
                    aria-current={l.current ? 'location' : undefined}
                    className={`relative rounded-full px-3 py-1.5 text-sm transition-colors ${l.current ? 'font-medium text-[var(--r-primary-text)]' : 'text-[var(--r-muted)] hover:text-[var(--r-ink)]'}`}
                  >
                    {l.current && (
                      <motion.span
                        layoutId="request-nav-pill"
                        transition={{ duration: reduce ? 0 : 0.25, ease: EASE_OUT_EXPO }}
                        className="absolute inset-0 rounded-full border border-[var(--r-primary)]/20 bg-[var(--r-primary)]/10"
                      />
                    )}
                    <span className="relative z-10">{c.label}</span>
                  </a>
                )
              })}
            </div>
          )}

          <div className="flex shrink-0 items-center gap-2">
            {cta && (
              <a href={cta.href} className="inline-flex items-center gap-1.5 rounded-full bg-[var(--r-primary)] px-3.5 py-1.5 font-[family-name:var(--r-mono)] text-xs tracking-[0.08em] text-[var(--r-on-primary)] uppercase transition-colors hover:bg-[var(--r-ink)] hover:text-[var(--r-canvas)] md:px-4">
                <span>{cta.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            {chapters.length > 1 && (
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--r-line)] text-[var(--r-ink)] transition-colors hover:border-[var(--r-primary)] hover:text-[var(--r-primary-text)] md:hidden"
                aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={open}
                aria-controls="request-drawer"
              >
                {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
              </button>
            )}
          </div>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              id="request-drawer"
              initial={reduce ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: reduce ? 0 : 0.18 }}
              className="mt-2 rounded-2xl border border-[var(--r-line)] bg-[var(--r-surface)] p-3 shadow-[0_14px_36px_rgba(14,19,48,0.1)] md:hidden"
            >
              <div className="flex flex-col divide-y divide-[var(--r-line)]">
                {chapters.map((c, i) => {
                  const l = link(c, i)
                  return (
                    <a
                      key={c.id}
                      href={l.href}
                      onClick={() => setOpen(false)}
                      aria-current={l.current ? 'location' : undefined}
                      className={`flex items-center justify-between rounded-lg px-3 py-3 text-sm transition-colors ${l.current ? 'bg-[var(--r-primary)]/5 font-medium text-[var(--r-primary-text)]' : 'text-[var(--r-ink)] hover:text-[var(--r-primary-text)]'}`}
                    >
                      <span className="flex items-center gap-3">
                        <span className={`font-[family-name:var(--r-mono)] text-xs ${l.current ? 'text-[var(--r-primary-text)]' : 'text-[var(--r-muted)]'}`}>{c.number}</span>
                        <span>{c.label}</span>
                      </span>
                      {l.current && (
                        <span className="inline-flex items-center gap-1.5 font-[family-name:var(--r-mono)] text-[10px] tracking-[0.12em] text-[var(--r-live-text)] uppercase">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#12A064]" />
                          Active
                        </span>
                      )}
                    </a>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}

/** Bottom bar: a track with one node per chapter and a lime packet that travels as you scroll. */
export function RequestProgress({ chapters }: { chapters: Chapter[] }) {
  const reduce = useReducedMotion()
  const n = chapters.length
  const [progress, setProgress] = useState(0)
  const ids = chapters.map((c) => c.id).join(',')

  useEffect(() => {
    const root = document.querySelector('.request-progress-anchor')?.closest('.portfolio-root')
    if (!root || n < 2) return
    let frame = 0
    const compute = () => {
      const els = ids.split(',').map((id) => root.querySelector<HTMLElement>(`#${id}`))
      if (!els.every(Boolean)) return
      const anchor = window.innerHeight * 0.42
      const tops = els.map((el) => (el as HTMLElement).getBoundingClientRect().top)
      if (anchor <= tops[0]) return setProgress(0)
      if (anchor >= tops[n - 1]) return setProgress(1)
      for (let i = 0; i < n - 1; i++) {
        if (anchor >= tops[i] && anchor < tops[i + 1]) return setProgress((i + (anchor - tops[i]) / Math.max(tops[i + 1] - tops[i], 1)) / (n - 1))
      }
    }
    const schedule = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(compute)
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [ids, n])

  if (n < 2) return <div className="request-progress-anchor" />
  const active = Math.min(n - 1, Math.max(0, Math.round(progress * (n - 1))))
  const edge = `calc(100%/${n * 2})`
  const ease = { duration: reduce ? 0 : 0.25, ease: EASE_OUT_EXPO }

  return (
    // Sticky with no height: the bar floats over the bottom of the screen; the footer leaves room for it.
    <aside aria-label="Chapter progress" className="request-progress-anchor sticky bottom-3 z-40 h-0 px-3 sm:px-4 md:bottom-4">
      <div className="mx-auto max-w-5xl">
        <div className="absolute right-3 bottom-0 left-3 sm:right-4 sm:left-4">
          <div className="mx-auto max-w-5xl rounded-2xl border border-[var(--r-line)] bg-[color-mix(in_srgb,var(--r-surface)_95%,transparent)] px-3 py-2 shadow-[0_8px_28px_rgba(14,19,48,0.08)] backdrop-blur-sm md:px-5 md:py-2.5">
            <div className="mb-1.5 flex items-center justify-between gap-2 px-1 md:hidden">
              <span className="font-[family-name:var(--r-mono)] text-[10px] tracking-[0.12em] text-[var(--r-muted)] uppercase">The Request</span>
              <span className="inline-flex items-center gap-1.5 font-[family-name:var(--r-mono)] text-[10px] tracking-[0.12em] text-[var(--r-ink)] uppercase">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#12A064]" />
                {chapters[active].number} — {chapters[active].label}
              </span>
            </div>
            <div className="relative">
              <div aria-hidden="true" className="relative flex h-4 items-center">
                <div className="absolute h-[2px] bg-[var(--r-line)]" style={{ left: edge, right: edge }}>
                  <motion.div className="h-full origin-left bg-[var(--r-primary)]" initial={false} animate={{ scaleX: progress }} transition={ease} />
                </div>
                <div className="relative z-10 grid w-full items-center" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
                  {chapters.map((c, i) => (
                    <div key={c.id} className="flex justify-center">
                      <span className={`h-2.5 w-2.5 rounded-full border transition-colors ${i === active ? 'border-[var(--r-primary)] bg-[var(--r-primary)]' : i < active ? 'border-[var(--r-primary)] bg-[var(--r-primary)]/25' : 'border-[var(--r-line)] bg-[var(--r-surface)]'}`} />
                    </div>
                  ))}
                </div>
                <div className="pointer-events-none absolute top-1/2 z-20 -translate-y-1/2" style={{ left: edge, right: edge }}>
                  <motion.div
                    className="absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 border-[#0E1330] bg-[#D6F25B] shadow-[0_0_0_3px_rgba(214,242,91,0.45)]"
                    style={{ top: '-7px' }}
                    initial={false}
                    animate={{ left: `${progress * 100}%` }}
                    transition={ease}
                  />
                </div>
              </div>
              <div className="mt-0.5 grid items-center" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
                {chapters.map((c, i) => (
                  <ScrollLink
                    key={c.id}
                    to={c.id}
                    className={`group flex items-center justify-center gap-1.5 rounded-md px-1 py-1.5 transition-colors ${i === active ? 'font-semibold text-[var(--r-primary-text)]' : i < active ? 'text-[var(--r-ink)]' : 'text-[var(--r-muted)] hover:text-[var(--r-primary-text)]'}`}
                  >
                    <span className="font-[family-name:var(--r-mono)] text-[10px] md:text-[11px]">{c.number}</span>
                    <span className="hidden truncate font-[family-name:var(--r-mono)] text-[11px] tracking-[0.02em] md:inline">{c.label}</span>
                    <span className="sr-only">{`Chapter ${c.number}: ${c.label}`}</span>
                  </ScrollLink>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

/** Primary mail button plus a pill that copies the address. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked (insecure page or denied): the address is still visible and selectable on the button.
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? 'Email address copied' : `Copy email address ${email}`}
      className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--r-line)] bg-[var(--r-surface)] px-5 py-3.5 font-[family-name:var(--r-mono)] text-sm text-[var(--r-ink)] transition-colors hover:border-[var(--r-primary)]"
    >
      {copied ? <Check className="h-4 w-4 shrink-0 text-[#12A064]" aria-hidden="true" /> : <Copy className="h-4 w-4 shrink-0 text-[var(--r-muted)]" aria-hidden="true" />}
      <span className="min-w-0 [overflow-wrap:anywhere]">{copied ? 'Copied' : email}</span>
    </button>
  )
}
