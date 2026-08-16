import React from 'react'
import { Skill } from '@/types/portfolio'
import MotionReveal from './MotionReveal'

interface CapabilityGroupProps {
  category: string
  skills: Skill[]
  index: number
}

export default function CapabilityGroup({ category, skills, index }: CapabilityGroupProps) {
  const formattedIndex = (index + 1).toString().padStart(2, '0')

  return (
    <div className="flex flex-col gap-6 w-full">
      <MotionReveal direction="up">
        <div className="flex items-baseline gap-4 mb-2 border-b border-[var(--minimal-border)] pb-4">
          <span className="text-xs font-mono tracking-widest text-[var(--minimal-muted)]">
            {formattedIndex}
          </span>
          <h4 className="text-sm font-medium tracking-widest uppercase text-[var(--minimal-text)]">
            {category}
          </h4>
        </div>
      </MotionReveal>
      
      <div className="flex flex-col gap-3">
        {skills.map((skill, i) => (
          <MotionReveal key={skill.name} direction="up" delay={0.05 * i}>
            <div className="flex items-center justify-between group">
              <span className="text-base font-light text-[var(--minimal-muted)] group-hover:text-[var(--minimal-text)] transition-colors">
                {skill.name}
              </span>
              {/* Optional: if proficiency exists, show it subtly, but usually minimal implies leaving it out. We will omit it for extreme restraint. */}
            </div>
          </MotionReveal>
        ))}
      </div>
    </div>
  )
}
