'use client'

import React, { useEffect, useState } from 'react'
import { motion } from 'motion/react'

export default function Cursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isPointer, setIsPointer] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [isTouch, setIsTouch] = useState(false)

  useEffect(() => {
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    if (isCoarse) {
      // Defer state update to avoid synchronous setState warning
      const timer = setTimeout(() => setIsTouch(true), 0);
      return () => clearTimeout(timer);
    }

    let rafId: number;
    let lastX = 0;
    let lastY = 0;

    const onMouseMove = (e: MouseEvent) => {
      if (!isVisible) setIsVisible(true)
      lastX = e.clientX;
      lastY = e.clientY;
      
      // Use requestAnimationFrame for smooth non-blocking performance
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setPosition({ x: lastX, y: lastY })
      })

      // Check if hovering over clickable elements
      const target = e.target as HTMLElement
      const isClickable = window.getComputedStyle(target).cursor === 'pointer' || 
                          target.tagName.toLowerCase() === 'a' ||
                          target.tagName.toLowerCase() === 'button'
      
      setIsPointer(isClickable)
    }

    const onMouseLeave = () => setIsVisible(false)

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('mouseleave', onMouseLeave)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseleave', onMouseLeave)
      if (rafId) cancelAnimationFrame(rafId);
    }
  }, [isVisible])

  // Do not render custom cursor on touch devices or if mouse hasn't entered viewport
  if (isTouch || !isVisible) return null

  return (
    <>
      {/* Outer Ring */}
      <motion.div
        className="fixed top-0 left-0 w-8 h-8 rounded-full border-2 border-[var(--modern-accent)] pointer-events-none z-[100] hidden md:block opacity-50"
        animate={{
          x: position.x - 16,
          y: position.y - 16,
          scale: isPointer ? 1.5 : 1,
        }}
        transition={{
          type: "spring",
          stiffness: 150,
          damping: 15,
          mass: 0.1
        }}
      />
      {/* Inner Dot */}
      <motion.div
        className="fixed top-0 left-0 w-2 h-2 rounded-full bg-[var(--modern-accent)] pointer-events-none z-[100] hidden md:block"
        animate={{
          x: position.x - 4,
          y: position.y - 4,
          opacity: isPointer ? 0 : 1,
        }}
        transition={{
          type: "tween",
          ease: "linear",
          duration: 0
        }}
      />
    </>
  )
}
