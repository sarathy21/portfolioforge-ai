import React from 'react'
import MotionReveal from './MotionReveal'

interface TimelineItemProps {
  title: string
  subtitle: string
  dateLeft?: string | null
  dateRight?: string | null
  description?: string | null
  highlights?: string[]
}

export default function TimelineItem({ 
  title, 
  subtitle, 
  dateLeft, 
  dateRight, 
  description,
  highlights 
}: TimelineItemProps) {
  return (
    <div className="w-full py-12 md:py-16 border-b border-[var(--minimal-border)] last:border-b-0 group">
      <div className="flex flex-col md:flex-row gap-6 md:gap-16">
        
        {/* Left: Dates or Subtitle */}
        <div className="md:w-1/4 flex flex-col gap-2">
          {dateLeft && (
            <MotionReveal direction="up">
              <span className="text-sm font-mono tracking-widest text-[var(--minimal-muted)] uppercase">
                {dateLeft}
                {dateRight ? ` — ${dateRight}` : ''}
              </span>
            </MotionReveal>
          )}
          {!dateLeft && (
            <MotionReveal direction="up">
               <span className="text-sm font-mono tracking-widest text-[var(--minimal-muted)] uppercase">
                 {subtitle}
               </span>
            </MotionReveal>
          )}
        </div>

        {/* Right: Content */}
        <div className="md:w-3/4 flex flex-col gap-4">
          <MotionReveal direction="up" delay={0.1}>
            <h3 className="text-2xl md:text-3xl font-light tracking-tight text-[var(--minimal-text)]">
              {title}
            </h3>
            {dateLeft && (
              <div className="text-lg text-[var(--minimal-muted)] font-light mt-1">
                {subtitle}
              </div>
            )}
          </MotionReveal>
          
          {description && (
            <MotionReveal direction="up" delay={0.2}>
              <p className="text-base text-[var(--minimal-muted)] font-light leading-relaxed mt-4 max-w-2xl">
                {description}
              </p>
            </MotionReveal>
          )}

          {highlights && highlights.length > 0 && (
            <MotionReveal direction="up" delay={0.3}>
              <ul className="mt-6 flex flex-col gap-3">
                {highlights.map((highlight, i) => (
                  <li key={i} className="text-base text-[var(--minimal-muted)] font-light leading-relaxed flex items-start gap-4">
                    <span className="text-[var(--minimal-border)] mt-1.5">—</span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </MotionReveal>
          )}
        </div>
      </div>
    </div>
  )
}
