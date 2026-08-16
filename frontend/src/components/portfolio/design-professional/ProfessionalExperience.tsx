'use client'

import React from 'react'
import { Experience } from '@/types/portfolio'
import { motion } from 'motion/react'

interface ProfessionalExperienceProps {
  experience: Experience[]
}

export default function ProfessionalExperience({ experience }: ProfessionalExperienceProps) {
  if (!experience || experience.length === 0) return null

  return (
    <div className="w-full flex flex-col max-w-4xl mx-auto">
      {experience.map((exp, idx) => (
        <motion.div 
          key={`${exp.company}-${idx}`}
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5, delay: idx * 0.1, ease: [0.4, 0, 0.2, 1] }}
          className="group relative flex flex-col md:flex-row gap-6 md:gap-12 py-12 border-b border-[var(--prof-border)] last:border-b-0"
        >
          {/* Left Column: Date and Company */}
          <div className="md:w-1/3 flex flex-col md:text-right pt-1 md:border-r border-[var(--prof-border)] md:pr-12 group-hover:border-[var(--prof-accent)] transition-colors duration-500">
            <span className="text-sm font-semibold tracking-widest text-[var(--prof-muted)] uppercase mb-2">
              {exp.startDate} — {exp.endDate || 'Present'}
            </span>
            <h3 className="text-xl font-bold text-[var(--prof-text)]">
              {exp.company}
            </h3>
          </div>

          {/* Right Column: Role and Content */}
          <div className="md:w-2/3 flex flex-col">
            <h4 className="text-2xl font-semibold text-[var(--prof-text)] mb-4 group-hover:text-[var(--prof-accent)] transition-colors duration-300">
              {exp.role}
            </h4>
            
            {exp.description && (
              <p className="text-[var(--prof-text-soft)] text-base leading-relaxed mb-6">
                {exp.description}
              </p>
            )}

            {exp.achievements && exp.achievements.length > 0 && (
              <ul className="flex flex-col gap-3">
                {exp.achievements.map((achieve, i) => (
                  <li key={i} className="flex items-start gap-3 text-[var(--prof-text-soft)] leading-relaxed">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--prof-border)] flex-shrink-0 group-hover:bg-[var(--prof-accent)] transition-colors" />
                    <span>{achieve}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
