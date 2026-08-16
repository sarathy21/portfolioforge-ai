'use client'

import React from 'react'
import { motion } from 'motion/react'
import { ResumeAnalysis } from '@/types/portfolio'
import { MapPin, Mail } from 'lucide-react'

interface ModernAboutProps {
  personal: ResumeAnalysis['personal']
  professional: ResumeAnalysis['professional']
}

export default function ModernAbout({ personal, professional }: ModernAboutProps) {
  if (!professional.summary) return null

  // Extract location or fallback to simple metadata
  const location = personal.location
  const hasMetadata = location || personal.email || personal.linkedin || personal.github

  return (
    <div className="w-full bg-white py-24 md:py-32 relative" id="about">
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
                <span className="font-mono text-[var(--modern-muted)] tracking-[0.2em]" style={{ fontSize: 'var(--type-caption)' }}>01</span>
                <div className="w-8 h-px bg-[var(--modern-border)]" />
                <span className="font-bold tracking-[0.2em] uppercase text-[var(--modern-accent)]" style={{ fontSize: 'var(--type-label)' }}>About</span>
              </div>
              <h2 className="font-black tracking-tight text-[var(--modern-text)] leading-[1.1] modern-theme-serif" style={{ fontSize: 'var(--type-section-display)', wordBreak: 'normal' }}>
                WHO I AM.
              </h2>
            </motion.div>
          </div>

          {/* Right Column - Summary & Metadata */}
          <div className="lg:col-span-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: 0.1 }}
            >
              {/* Massive Editorial Summary */}
              <p className="leading-relaxed text-[var(--modern-text)] max-w-[760px] font-medium tracking-tight mb-16 whitespace-pre-line modern-theme-serif" style={{ fontSize: 'var(--type-subheading)' }}>
                {professional.summary}
              </p>

              {/* Minimalist Metadata Grid (Only rendered if actual data exists) */}
              {hasMetadata && (
                <div className="grid sm:grid-cols-2 gap-8 pt-12 border-t border-[var(--modern-border)]">
                  {location && (
                    <div>
                      <div className="font-bold tracking-[0.2em] uppercase text-[var(--modern-muted)] mb-3" style={{ fontSize: 'var(--type-label)' }}>Location</div>
                      <div className="flex items-center gap-2 font-semibold text-[var(--modern-text)]" style={{ fontSize: 'var(--type-body)' }}>
                        <MapPin className="w-4 h-4 text-[var(--modern-accent)]" /> {location}
                      </div>
                    </div>
                  )}
                  {personal.email && (
                    <div>
                      <div className="font-bold tracking-[0.2em] uppercase text-[var(--modern-muted)] mb-3" style={{ fontSize: 'var(--type-label)' }}>Email</div>
                      <a href={`mailto:${personal.email}`} className="flex items-center gap-2 font-semibold text-[var(--modern-text)] hover:text-[var(--modern-accent)] transition-colors" style={{ fontSize: 'var(--type-body)' }}>
                        <Mail className="w-4 h-4 text-[var(--modern-accent)]" /> {personal.email}
                      </a>
                    </div>
                  )}
                  {personal.linkedin && (
                    <div>
                      <div className="font-bold tracking-[0.2em] uppercase text-[var(--modern-muted)] mb-3" style={{ fontSize: 'var(--type-label)' }}>LinkedIn</div>
                      <a href={personal.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-[var(--modern-text)] hover:text-[var(--modern-accent)] transition-colors" style={{ fontSize: 'var(--type-body)' }}>
                        <svg className="w-4 h-4 text-[var(--modern-accent)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg> Profile
                      </a>
                    </div>
                  )}
                  {personal.github && (
                    <div>
                      <div className="font-bold tracking-[0.2em] uppercase text-[var(--modern-muted)] mb-3" style={{ fontSize: 'var(--type-label)' }}>GitHub</div>
                      <a href={personal.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-[var(--modern-text)] hover:text-[var(--modern-accent)] transition-colors" style={{ fontSize: 'var(--type-body)' }}>
                        <svg className="w-4 h-4 text-[var(--modern-accent)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg> Profile
                      </a>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </div>
          
        </div>
      </div>
    </div>
  )
}
