'use client'

import React from 'react'
import { motion } from 'motion/react'
import { ResumeAnalysis } from '@/types/portfolio'

export default function ModernExperience({ experience }: { experience: ResumeAnalysis['experience'] }) {
  if (!experience || experience.length === 0) return null

  return (
    <div className="w-full bg-[var(--modern-surface)] text-[var(--modern-text)] py-24 md:py-32 relative overflow-hidden" id="experience">
      
      <div className="portfolio-container relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(260px,0.7fr)_minmax(0,1.3fr)] gap-12 lg:gap-16">
          
          {/* Left Column - Eyebrow & Title */}
          <div className="min-w-0">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="sticky top-32"
            >
              <div className="flex items-center gap-4 mb-8">
                <span className="font-mono text-[var(--modern-muted)] tracking-[0.2em]" style={{ fontSize: 'var(--type-caption)' }}>04</span>
                <div className="w-8 h-px bg-[var(--modern-border)]" />
                <span className="font-bold tracking-[0.2em] uppercase text-[var(--modern-accent)]" style={{ fontSize: 'var(--type-label)' }}>Career</span>
              </div>
              <h2 className="font-black tracking-tight text-[var(--modern-text)] leading-[1.1] break-words modern-theme-serif" style={{ fontSize: 'var(--type-section-display)', wordBreak: 'normal' }}>
                EXPERIENCE.
              </h2>
            </motion.div>
          </div>

          {/* Right Column - Cinematic Timeline */}
          <div className="relative min-w-0">
            
            {/* Structural Vertical Line */}
            <div className="absolute left-[24px] md:left-[32px] top-4 bottom-4 w-px bg-[var(--modern-border)] opacity-100" />

            <div className="flex flex-col gap-24">
              {experience.map((exp, index) => {
                const number = index + 1 < 10 ? `0${index + 1}` : index + 1
                
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.7, delay: index * 0.1, ease: "easeOut" }}
                    className="grid grid-cols-[48px_1fr] md:grid-cols-[64px_1fr] gap-6 md:gap-10 relative"
                  >
                    {/* Active Timeline Node / Step Number */}
                    <div className="w-[48px] md:w-[64px] h-[48px] md:h-[64px] bg-white border border-[var(--modern-border)] rounded-full flex items-center justify-center z-10 transition-colors shrink-0 shadow-sm">
                      <span className="font-bold text-[var(--modern-accent)]" style={{ fontSize: 'var(--type-body)' }}>
                        {number}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="pt-3 min-w-0">
                      
                      <div className="flex flex-col xl:flex-row xl:items-baseline justify-between gap-2 mb-4 min-w-0">
                        <h3 className="font-bold text-[var(--modern-text)] tracking-tight w-full xl:w-auto" style={{ wordBreak: 'normal', fontSize: 'var(--type-subheading)' }}>
                          {exp.role}
                        </h3>
                        <div className="font-mono text-[var(--modern-accent)] font-bold tracking-widest uppercase shrink-0" style={{ fontSize: 'var(--type-caption)' }}>
                          {exp.startDate} {exp.endDate ? `— ${exp.endDate}` : '— Present'}
                        </div>
                      </div>

                      <div className="font-medium text-[var(--modern-muted)] mb-8" style={{ fontSize: 'var(--type-body)' }}>
                        {exp.company}
                      </div>

                      {exp.description && (
                        <p className="leading-relaxed text-[var(--modern-secondary)] mb-8 max-w-2xl font-medium" style={{ fontSize: 'var(--type-body)' }}>
                          {exp.description}
                        </p>
                      )}

                      {exp.achievements && exp.achievements.length > 0 && (
                        <ul className="flex flex-col gap-4 max-w-3xl">
                          {exp.achievements.map((achievement: string, hIdx: number) => (
                            <li key={hIdx} className="flex items-start gap-4 text-[var(--modern-muted)] leading-relaxed" style={{ fontSize: 'var(--type-body)' }}>
                              <span className="text-[var(--modern-border)] mt-1.5 shrink-0 select-none">
                                ──
                              </span>
                              <span>{achievement}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      
                    </div>
                  </motion.div>
                )
              })}
            </div>
            
          </div>
          
        </div>
      </div>
    </div>
  )
}
