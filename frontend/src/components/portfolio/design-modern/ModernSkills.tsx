'use client'

import React, { useMemo } from 'react'
import { motion } from 'motion/react'
import { ResumeAnalysis } from '@/types/portfolio'

export default function ModernSkills({ skills }: { skills: ResumeAnalysis['skills'] }) {
  // Categorize skills intelligently
  const categorizedSkills = useMemo(() => {
    const categories: Record<string, string[]> = {}
    
    if (skills) {
      skills.forEach(skill => {
        const cat = skill.category || 'Core Capabilities'
        if (!categories[cat]) categories[cat] = []
        categories[cat].push(skill.name)
      })
    }
    
    return Object.entries(categories).map(([title, items]) => ({ title, items }))
  }, [skills])

  if (!skills || skills.length === 0) return null

  return (
    <div className="w-full bg-[var(--modern-surface-soft)] py-24 md:py-32 relative" id="skills">
      <div className="portfolio-container">
        
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-24">
          
          {/* Left Column - Eyebrow & Title */}
          <div className="lg:col-span-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="sticky top-32"
            >
              <div className="flex items-center gap-4 mb-8">
                <span className="font-mono text-[var(--modern-muted)] tracking-[0.2em]" style={{ fontSize: 'var(--type-caption)' }}>02</span>
                <div className="w-8 h-px bg-[var(--modern-border)]" />
                <span className="font-bold tracking-[0.2em] uppercase text-[var(--modern-accent)]" style={{ fontSize: 'var(--type-label)' }}>Skills</span>
              </div>
              <h2 className="font-black tracking-tight text-[var(--modern-text)] leading-[1.1] break-words modern-theme-serif" style={{ fontSize: 'var(--type-section-display)' }}>
                CAPABILITIES.
              </h2>
            </motion.div>
          </div>

          {/* Right Column - Editorial Capability List */}
          <div className="lg:col-span-8 flex flex-col pt-4 lg:pt-0">
            {categorizedSkills.map((category, index) => {
              const number = index + 1 < 10 ? `0${index + 1}` : index + 1
              return (
                <motion.div
                  key={category.title}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group relative border-t border-[var(--modern-border)] py-10 md:py-14"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-[minmax(200px,0.4fr)_1fr] gap-6 lg:gap-12">
                    
                    {/* Category Number & Title */}
                    <div className="flex gap-4 md:gap-6 shrink-0 min-w-0">
                      <span className="font-bold text-[var(--modern-accent)] mt-1" style={{ fontSize: 'var(--type-body)' }}>
                        {number}
                      </span>
                      <h3 className="font-bold uppercase tracking-wide text-[var(--modern-text)] min-w-0 flex-1" style={{ wordBreak: 'normal', fontSize: 'var(--type-subheading)' }}>
                        {category.title}
                      </h3>
                    </div>

                    {/* Skill Tags */}
                    <div className="flex flex-wrap gap-x-3 gap-y-2 min-w-0 items-center text-[var(--modern-text)]">
                      {category.items.map((skill, i) => (
                        <React.Fragment key={i}>
                          <span className="font-medium leading-relaxed" style={{ fontSize: 'var(--type-body)' }}>
                            {skill}
                          </span>
                          {i < category.items.length - 1 && (
                            <span className="text-[var(--modern-muted)] text-xl font-black leading-none opacity-40">
                              ·
                            </span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>

                  </div>
                </motion.div>
              )
            })}
          </div>

        </div>
      </div>
    </div>
  )
}
