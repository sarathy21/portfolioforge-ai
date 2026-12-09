'use client'

import { useEffect, useState } from 'react'
import { useReducedMotion } from 'motion/react'

/**
 * Prints `text` one character at a time over `duration` ms, starting after `delay` ms. The server (and a visitor
 * without JavaScript, or with reduced motion) gets the full text at once; screen readers always get it from the
 * sr-only copy, so the typing never changes what they hear.
 */
export function Typed({ text, delay = 0, duration = 1200, className }: { text: string; delay?: number; duration?: number; className?: string }) {
  const reduce = useReducedMotion()
  const [shown, setShown] = useState<number | null>(null)
  useEffect(() => {
    if (reduce) return
    const step = Math.max(8, duration / Math.max(text.length, 1))
    let timer: ReturnType<typeof setInterval> | undefined
    // State is set inside timeouts, not the effect body: the full text is already painted, so this blanks it for the first frame of typing.
    const blank = setTimeout(() => setShown(0), 0)
    const begin = setTimeout(() => {
      timer = setInterval(() => setShown((n) => (n !== null && n < text.length ? n + 1 : n)), step)
    }, delay)
    return () => {
      clearTimeout(blank)
      clearTimeout(begin)
      clearInterval(timer)
    }
  }, [text, delay, duration, reduce])
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={className}>
        {shown === null ? text : text.slice(0, shown)}
      </span>
    </>
  )
}
