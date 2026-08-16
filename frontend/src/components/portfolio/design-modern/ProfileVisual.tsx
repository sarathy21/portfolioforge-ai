'use client'

import React from 'react'
import { motion } from 'motion/react'
import { ResumeAnalysis } from '@/types/portfolio'
import { Mail, MapPin, Download, ArrowUpRight } from 'lucide-react'

interface ProfileVisualProps {
  personal: ResumeAnalysis['personal']
  professional: ResumeAnalysis['professional']
  skills: ResumeAnalysis['skills']
}

export default function ProfileVisual({ personal }: ProfileVisualProps) {
  
  const initials = personal.name
    ? personal.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'K'

  const location = personal.location || 'Location unavailable'

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2 }}
      className="w-full max-w-[420px] bg-white rounded-[16px] border border-[var(--modern-border)] shadow-sm overflow-hidden flex flex-col"
    >
      <div className="p-8 flex flex-col gap-8">
        
        {/* Header: Avatar + Name */}
        <div className="flex items-center gap-6">
          <div className="w-[64px] h-[64px] rounded-full bg-[var(--modern-accent)] flex items-center justify-center shrink-0">
            <span className="text-white font-bold text-xl">{initials}</span>
          </div>
          <div className="font-bold modern-theme-serif text-xl tracking-tight text-[var(--modern-text)] uppercase" style={{ wordBreak: 'break-word' }}>
            {personal.name || 'Keerthivasan R'}
          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-[var(--modern-border)]" />

        {/* Contact Links */}
        <div className="flex flex-col gap-6">
          
          {personal.email && (
            <div className="flex items-center gap-4 text-[var(--modern-secondary)]">
              <Mail className="w-5 h-5 shrink-0" />
              <span className="text-[14px] font-medium break-all">{personal.email}</span>
            </div>
          )}

          <div className="flex items-center gap-4 text-[var(--modern-secondary)]">
            <MapPin className="w-5 h-5 shrink-0" />
            <span className="text-[14px] font-medium">{location}</span>
          </div>

          {personal.linkedin && (
            <a 
              href={personal.linkedin} 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-4 text-[var(--modern-text)] group hover:text-[var(--modern-accent)] transition-colors"
            >
              <div className="w-5 h-5 bg-[var(--modern-text)] text-white rounded-[4px] flex items-center justify-center shrink-0 group-hover:bg-[var(--modern-accent)] transition-colors">
                <span className="font-bold text-[10px]">in</span>
              </div>
              <span className="text-[14px] font-bold">View LinkedIn Profile</span>
              <ArrowUpRight className="w-4 h-4 text-[var(--modern-muted)] group-hover:text-[var(--modern-accent)] transition-colors ml-auto" />
            </a>
          )}
          
        </div>

      </div>

      {/* Footer / CTA */}
      <div className="p-8 pt-0">
        <a 
          href="#contact" 
          className="w-full bg-[var(--modern-text)] hover:bg-black transition-colors text-white rounded-[8px] py-4 px-6 flex items-center justify-center gap-3 group"
        >
          <span className="text-[13px] font-bold tracking-wider uppercase">Download Resume</span>
          <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
        </a>
      </div>

    </motion.div>
  )
}
