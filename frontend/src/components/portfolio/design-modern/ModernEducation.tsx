'use client'

import React from 'react'
import { motion } from 'motion/react'
import { ResumeAnalysis } from '@/types/portfolio'

export default function ModernEducation({ education }: { education: ResumeAnalysis['education'] }) {
  if (!education || education.length === 0) return null

  return (
    <div className="w-full bg-[var(--modern-bg)] py-24 md:py-32 relative" id="education">
      <div className="portfolio-container">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-24">
          
          {/* Left Column */}
          <div className="lg:col-span-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="sticky top-32"
            >
              <div className="flex items-center gap-4 mb-8">
                <span className="font-bold text-[var(--modern-accent)] tracking-[0.2em]" style={{ fontSize: 'var(--type-caption)' }}>05</span>
                <div className="w-8 h-px bg-[var(--modern-border)]" />
                <span className="font-bold tracking-[0.2em] uppercase text-[var(--modern-accent)]" style={{ fontSize: 'var(--type-label)' }}>Education</span>
              </div>
              <h2 className="font-black tracking-tight text-[var(--modern-text)] leading-[1.1] modern-theme-serif" style={{ fontSize: 'var(--type-section-display)', wordBreak: 'normal' }}>
                STUDIES.
              </h2>
            </motion.div>
          </div>

          {/* Right Column - Editorial List */}
          <div className="lg:col-span-8 flex flex-col pt-4 lg:pt-0">
            {education.map((edu, index) => {
              const number = index + 1 < 10 ? `0${index + 1}` : index + 1
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 25 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group relative border-t border-[var(--modern-border)] py-10 md:py-14"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start">
                    
                    {/* Index */}
                    <div className="md:col-span-1">
                      <span className="font-bold text-[var(--modern-accent)] mt-1" style={{ fontSize: 'var(--type-body)' }}>
                        {number}
                      </span>
                    </div>

                    {/* Degree & Field */}
                    <div className="md:col-span-4 min-w-0">
                      <h3 className="font-bold text-[var(--modern-text)] tracking-tight w-full" style={{ wordBreak: 'normal', fontSize: 'var(--type-subheading)' }}>
                        {edu.degree}
                      </h3>
                      {edu.field && (
                        <div className="text-[var(--modern-muted)] mt-1 font-medium" style={{ fontSize: 'var(--type-body)' }}>
                          {edu.field}
                        </div>
                      )}
                    </div>

                    {/* Institution */}
                    <div className="md:col-span-5 min-w-0">
                      <div className="text-[var(--modern-text)] font-medium" style={{ wordBreak: 'normal', fontSize: 'var(--type-body)' }}>
                        {edu.institution}
                      </div>
                    </div>

                    {/* Period */}
                    <div className="md:col-span-2 md:text-right min-w-0">
                      <div className="font-mono font-bold tracking-widest text-[var(--modern-muted)] uppercase mt-1" style={{ fontSize: 'var(--type-caption)' }}>
                        {edu.startDate} {edu.endDate ? `— ${edu.endDate}` : '— Present'}
                      </div>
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
