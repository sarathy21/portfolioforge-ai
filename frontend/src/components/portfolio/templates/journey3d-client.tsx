'use client'

import { useEffect, useRef } from 'react'
import type React from 'react'

declare global {
  interface Window {
    journey3dStart?: (root: HTMLElement) => void
    journey3dStop?: () => void
  }
}

const SRC = '/templates/journey-3d.js'

/** Loads the 3D script once and runs it on the surrounding template; its data-* attributes go to the script. */
export function Journey3D(data: React.HTMLAttributes<HTMLSpanElement> & Record<`data-${string}`, string | undefined>) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const marker = ref.current
    const root = marker?.parentElement
    if (!marker || !root) return
    Object.assign(root.dataset, marker.dataset)
    const run = () => window.journey3dStart?.(root)
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`)
    if (!script) {
      script = document.createElement('script')
      script.src = SRC
      document.head.appendChild(script)
    }
    if (window.journey3dStart) run()
    else script.addEventListener('load', run)
    return () => {
      script.removeEventListener('load', run)
      window.journey3dStop?.()
    }
  }, [])
  return <span ref={ref} hidden {...data} />
}
