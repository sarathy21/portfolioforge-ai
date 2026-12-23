'use client'

import { useEffect, useRef, useState } from 'react'

declare global {
  interface Window {
    crewStart?: (root: HTMLElement) => void
    crewStop?: () => void
  }
}

const SRC = '/templates/crew.js'

/** Loads the crew script once and runs it on the surrounding template. */
export function CrewMotion() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const root = ref.current?.parentElement
    if (!root) return
    const run = () => window.crewStart?.(root)
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`)
    if (!script) {
      script = document.createElement('script')
      script.src = SRC
      document.head.appendChild(script)
    }
    if (window.crewStart) run()
    else script.addEventListener('load', run)
    return () => {
      script.removeEventListener('load', run)
      window.crewStop?.()
    }
  }, [])
  return <span ref={ref} hidden />
}

export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState('Copy email')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setLabel('Copied')
    } catch {
      setLabel('Copy failed')
    }
    setTimeout(() => setLabel('Copy email'), 2000)
  }
  return (
    <button type="button" className="btn ghost" onClick={copy}>
      {label}
    </button>
  )
}
