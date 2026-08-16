'use client'

import React from 'react'
import { ResumeAnalysis } from '@/types/portfolio'
import { motion } from 'motion/react'

interface ProfessionalHeroProps {
  personal: ResumeAnalysis['personal']
  professional: ResumeAnalysis['professional']
}

export default function ProfessionalHero({ personal, professional }: ProfessionalHeroProps) {
  return (
    <div className="w-full min-h-[70vh] flex flex-col justify-center py-20 relative">
      <div className="flex flex-col lg:flex-row gap-16 lg:gap-24 items-start w-full">
        
        {/* Left: Large Role Statement */}
        <motion.div 
          className="lg:w-7/12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
        >
            {professional.headline && (
              <h1 className="text-4xl md:text-5xl lg:text-7xl font-semibold tracking-tight text-[var(--prof-text)] leading-[1.1] mb-8">
                {professional.headline}
              </h1>
            )}
            <p className="text-lg md:text-xl text-[var(--prof-text-soft)] leading-relaxed max-w-2xl font-light">
              {professional.summary}
            </p>
          </motion.div>

          {/* Right: Compact Identity Panel */}
          <motion.div 
            className="lg:w-5/12 w-full"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="bg-[var(--prof-surface)] border border-[var(--prof-border)] rounded-[var(--prof-radius)] p-8 md:p-10 shadow-sm flex flex-col">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full bg-[var(--prof-accent)] flex items-center justify-center text-white text-xl font-bold shadow-md">
                  {personal.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-[var(--prof-text)]">
                    {personal.name}
                  </h2>
                </div>
              </div>

              <div className="h-px w-full bg-[var(--prof-border)] mb-8" />

              <div className="flex flex-col gap-4">
                {personal.email && (
                  <div className="flex items-center justify-between group">
                    <span className="text-sm font-medium text-[var(--prof-muted)]">Email</span>
                    <a href={`mailto:${personal.email}`} className="text-sm font-medium text-[var(--prof-text)] hover:text-[var(--prof-accent)] transition-colors">
                      {personal.email}
                    </a>
                  </div>
                )}
                {personal.location && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[var(--prof-muted)]">Location</span>
                    <span className="text-sm font-medium text-[var(--prof-text)]">{personal.location}</span>
                  </div>
                )}
                {personal.linkedin && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-[var(--prof-muted)]">LinkedIn</span>
                    <a href={personal.linkedin} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-[var(--prof-text)] hover:text-[var(--prof-accent)] transition-colors">
                      View Profile ↗
                    </a>
                  </div>
                )}
              </div>

              {personal.email && (
                <a 
                  href={`mailto:${personal.email}`}
                  className="mt-10 w-full py-3 px-6 bg-[var(--prof-text)] text-[var(--prof-bg)] text-center font-medium rounded-[var(--prof-radius)] hover:bg-[var(--prof-accent)] transition-colors"
                >
                  Contact Me
                </a>
              )}
            </div>
        </motion.div>
      </div>
    </div>
  )
}
