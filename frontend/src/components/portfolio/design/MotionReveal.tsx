'use client'

import React from 'react'
import { motion, useReducedMotion } from 'motion/react'

interface MotionRevealProps {
  children: React.ReactNode
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right' | 'none'
  className?: string
}

export default function MotionReveal({ 
  children, 
  delay = 0, 
  direction = 'up',
  className = ''
}: MotionRevealProps) {
  const shouldReduceMotion = useReducedMotion()

  const getInitial = () => {
    if (shouldReduceMotion || direction === 'none') return { opacity: 0 }
    switch (direction) {
      case 'up': return { opacity: 0, y: 30 }
      case 'down': return { opacity: 0, y: -30 }
      case 'left': return { opacity: 0, x: 30 }
      case 'right': return { opacity: 0, x: -30 }
      default: return { opacity: 0 }
    }
  }

  const getAnimate = () => {
    if (shouldReduceMotion || direction === 'none') return { opacity: 1 }
    return { opacity: 1, y: 0, x: 0 }
  }

  return (
    <motion.div
      initial={getInitial()}
      whileInView={getAnimate()}
      viewport={{ once: true, margin: '-50px' }}
      transition={{
        duration: 0.8,
        delay,
        ease: [0.16, 1, 0.3, 1] // Custom refined ease (similar to Expo/Circ)
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
