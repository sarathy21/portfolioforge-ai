'use client'

import { useSyncExternalStore } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(FINE_POINTER)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

/**
 * A soft ring that trails the mouse. Only for mouse-like pointers and only without reduced motion; touch and
 * keyboard visitors never see it. The real cursor is left alone, so nothing is hidden from anyone.
 */
export function CursorFollower() {
  const fine = useSyncExternalStore(subscribe, () => window.matchMedia(FINE_POINTER).matches, () => false)
  const reduce = useReducedMotion()
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 380, damping: 32, mass: 0.4 })
  if (!fine || reduce) return null
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white mix-blend-difference"
      style={{ x: sx, y: sy }}
      ref={(el) => {
        if (!el) return
        const move = (e: PointerEvent) => {
          x.set(e.clientX)
          y.set(e.clientY)
        }
        window.addEventListener('pointermove', move, { passive: true })
        return () => window.removeEventListener('pointermove', move)
      }}
    />
  )
}
