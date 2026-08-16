'use client'

import React from 'react'
import { motion } from 'motion/react'
import { ResumeAnalysis } from '@/types/portfolio'
import { ArrowUpRight } from 'lucide-react'
import { usePortfolioAnalytics } from '../AnalyticsProvider'

interface ModernContactProps {
  personal: ResumeAnalysis['personal']
  navLinks: { id: string; label: string }[]
}

export default function ModernContact({ personal, navLinks }: ModernContactProps) {
  const { track } = usePortfolioAnalytics()

  // Build contact links array
  const contactLinks = []
  if (personal.email) {
    contactLinks.push({ label: 'EMAIL', href: `mailto:${personal.email}`, type: 'contact_click' as const })
  }
  if (personal.linkedin) {
    contactLinks.push({ label: 'LINKEDIN', href: personal.linkedin, type: 'social_click' as const })
  }
  if (personal.github) {
    contactLinks.push({ label: 'GITHUB', href: personal.github, type: 'social_click' as const })
  }
  if (personal.website) {
    contactLinks.push({ label: 'WEBSITE', href: personal.website, type: 'social_click' as const })
  }

  return (
    <div className="w-full bg-[var(--modern-bg)] text-[var(--modern-text)] pt-24 pb-12 relative overflow-hidden" id="contact">
      
      <div className="portfolio-container relative z-10">
        
        {/* Signature Ending */}
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-24 mb-32">
          
          <div className="lg:col-span-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="font-black tracking-tight text-[var(--modern-text)] leading-[1.1] mb-8 modern-theme-serif" style={{ wordBreak: 'normal', fontSize: 'var(--type-display)' }}>
                GET IN TOUCH.
              </h2>
              <p className="font-medium text-[var(--modern-muted)] max-w-xl" style={{ fontSize: 'var(--type-subheading)' }}>
                Have an idea or opportunity? Let&apos;s connect and make it happen.
              </p>
            </motion.div>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-end pt-8 lg:pt-0">
            {contactLinks.length > 0 && (
              <div className="flex flex-col gap-6">
                {contactLinks.map((contact, index) => (
                  <motion.a
                    key={index}
                    href={contact.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track(contact.type, { platform: contact.label })}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className="group flex items-center justify-between pb-6 border-b border-[var(--modern-border)] hover:border-[var(--modern-accent)] transition-colors"
                  >
                    <span className="font-bold tracking-tight text-[var(--modern-text)] group-hover:text-[var(--modern-accent)] transition-colors break-all" style={{ fontSize: 'var(--type-subheading)' }}>
                      {contact.label}
                    </span>
                    <ArrowUpRight className="w-6 h-6 text-[var(--modern-muted)] group-hover:text-[var(--modern-accent)] group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                  </motion.a>
                ))}
              </div>
            )}
          </div>
          
        </div>

        {/* Footer Navigation */}
        <div className="border-t border-[var(--modern-border)] pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
              {navLinks.map((link) => (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  className="font-bold uppercase tracking-[0.2em] text-[var(--modern-muted)] hover:text-[var(--modern-text)] transition-colors"
                  style={{ fontSize: 'var(--type-caption)' }}
                >
                  {link.label}
                </a>
              ))}
            </div>
            <p className="font-medium text-[var(--modern-muted)] tracking-wider" style={{ fontSize: 'var(--type-caption)' }}>
              © {new Date().getFullYear()} {personal.name || 'PORTFOLIO'}. ALL RIGHTS RESERVED.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
