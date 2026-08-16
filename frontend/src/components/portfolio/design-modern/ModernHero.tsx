'use client'

import React from 'react'
import { motion } from 'motion/react'
import { ResumeAnalysis } from '@/types/portfolio'
import { ArrowRight, Mail } from 'lucide-react'
import ProfileVisual from './ProfileVisual'

interface ModernHeroProps {
  personal: ResumeAnalysis['personal']
  professional: ResumeAnalysis['professional']
  skills: ResumeAnalysis['skills']
  experience: ResumeAnalysis['experience']
  projects: ResumeAnalysis['projects']
  certifications?: ResumeAnalysis['certifications']
}

export default function ModernHero({ personal, professional, skills, projects, certifications }: ModernHeroProps) {
  // 1. Data-Driven Statistics (Strictly array lengths)
  const stats = []
  if (projects && projects.length > 0) {
    stats.push({ value: projects.length < 10 ? `0${projects.length}` : projects.length, label: 'PROJECTS' })
  }
  if (skills && skills.length > 0) {
    stats.push({ value: skills.length < 10 ? `0${skills.length}` : skills.length, label: 'SKILLS' })
  }
  if (certifications && certifications.length > 0) {
    stats.push({ value: certifications.length < 10 ? `0${certifications.length}` : certifications.length, label: 'CERTIFICATIONS' })
  }

  // 2. Eyebrow (Location or default)
  const location = personal.location
  const eyebrow = location ? `${location}` : "HELLO, I'M"

  return (
    <div className="relative min-h-[100svh] flex items-center overflow-hidden bg-[var(--modern-bg)] pt-28 pb-20">
      
      <div className="relative z-10 portfolio-container w-full">
        {/* Asymmetric Desktop Composition */}
        <div 
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)] items-center pt-8"
          style={{ gap: 'clamp(40px, 6vw, 96px)' }}
        >
          
          {/* LEFT — Editorial Typography */}
          <div className="flex flex-col justify-center order-1 w-full max-w-2xl min-w-0">
            
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="flex items-center gap-3 mb-6"
            >
              <div className="w-4 h-[1px] bg-[var(--modern-accent)]" />
              <span className="font-bold uppercase tracking-[0.2em] text-[var(--modern-muted)]" style={{ fontSize: 'var(--type-label)' }}>
                {eyebrow}
              </span>
            </motion.div>

            {/* Massive Signature Name */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
              className="mb-6 w-full"
            >
              <h1 className="font-black text-[var(--modern-text)] tracking-tight leading-[1] modern-theme-serif" 
                  style={{ wordBreak: 'normal', overflowWrap: 'normal', minWidth: 0, fontSize: 'var(--type-display)' }}>
                {personal.name || 'PORTFOLIO'}
              </h1>
            </motion.div>

            {/* Strict Data-Driven Headline (No fallbacks to skills) */}
            {professional.headline && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mb-8"
              >
                <h2 className="font-bold uppercase tracking-wider text-[var(--modern-accent)] leading-relaxed max-w-2xl" style={{ fontSize: 'var(--type-subheading)' }}>
                  {professional.headline}
                </h2>
              </motion.div>
            )}

            {/* Constrained Summary */}
            {professional.summary && (
              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="leading-relaxed text-[var(--modern-secondary)] max-w-[620px] mb-12 modern-theme-serif"
                style={{ fontSize: 'var(--type-body)' }}
              >
                {professional.summary}
              </motion.p>
            )}

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-16"
            >
              <a
                href="#projects"
                className="group flex items-center justify-center gap-2 px-8 py-4 bg-[var(--modern-text)] text-white rounded-full font-bold text-[13px] tracking-wide hover:bg-black transition-all shadow-lg hover:shadow-xl min-h-[44px] focus:ring-2 focus:ring-[var(--modern-accent)] focus:outline-none"
              >
                VIEW MY WORK
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
              {(personal.email || personal.linkedin) && (
                <a
                  href="#contact"
                  className="group flex items-center justify-center gap-2 px-8 py-4 bg-transparent text-[var(--modern-text)] border border-[var(--modern-border)] rounded-full font-bold text-[13px] tracking-wide hover:bg-[var(--modern-surface-hover)] transition-all min-h-[44px] focus:ring-2 focus:ring-[var(--modern-border)] focus:outline-none"
                >
                  CONTACT
                  <Mail className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity" />
                </a>
              )}
            </motion.div>

            {/* Strict Array Statistics */}
            {stats.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="flex flex-wrap items-center gap-8 md:gap-12 pt-8 border-t border-[var(--modern-border)]"
              >
                {stats.map((stat, idx) => (
                  <div key={idx} className="flex flex-col">
                    <span className="font-black text-[var(--modern-text)] tracking-tighter" style={{ fontSize: 'var(--type-section-title)' }}>
                      {stat.value}
                    </span>
                    <span className="font-bold uppercase tracking-[0.15em] text-[var(--modern-muted)] mt-1" style={{ fontSize: 'var(--type-caption)' }}>
                      {stat.label}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}

          </div>

          {/* RIGHT — Visual Identity Object */}
          <div className="flex justify-center items-center lg:justify-end order-2 w-full min-w-0">
            <ProfileVisual 
              personal={personal}
              professional={professional}
              skills={skills}
            />
          </div>

        </div>
      </div>
    </div>
  )
}
