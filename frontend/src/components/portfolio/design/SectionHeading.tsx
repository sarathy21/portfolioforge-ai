import React from 'react'
import MotionReveal from './MotionReveal'

interface SectionHeadingProps {
  number: string
  title: string
  className?: string
}

export default function SectionHeading({ number, title, className = '' }: SectionHeadingProps) {
  return (
    <div className={`flex flex-col md:flex-row md:items-baseline gap-4 md:gap-12 mb-12 md:mb-20 ${className}`}>
      <MotionReveal direction="up" className="md:w-1/4">
        <span className="text-sm font-mono tracking-widest text-[var(--minimal-muted)]">
          {number}
        </span>
      </MotionReveal>
      <MotionReveal direction="up" delay={0.1} className="md:w-3/4">
        <h2 className="text-3xl md:text-5xl font-light tracking-tight text-[var(--minimal-text)] uppercase">
          {title}
        </h2>
      </MotionReveal>
    </div>
  )
}
