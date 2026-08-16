'use client'

import React from 'react'
import { motion } from 'motion/react'
import { ResumeAnalysis } from '@/types/portfolio'
import { ArrowUpRight } from 'lucide-react'

export default function ModernCertifications({ certifications }: { certifications?: ResumeAnalysis['certifications'] }) {
  if (!certifications || certifications.length === 0) return null

  return (
    <div className="w-full bg-[var(--modern-surface-soft)] py-24 md:py-32 relative" id="certifications">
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
                <span className="font-bold text-[var(--modern-accent)] tracking-[0.2em]" style={{ fontSize: 'var(--type-caption)' }}>06</span>
                <div className="w-8 h-px bg-[var(--modern-border)]" />
                <span className="font-bold tracking-[0.2em] uppercase text-[var(--modern-accent)]" style={{ fontSize: 'var(--type-label)' }}>Credentials</span>
              </div>
              <h2 className="font-black tracking-tight text-[var(--modern-text)] leading-[1.1] break-words modern-theme-serif" style={{ fontSize: 'var(--type-section-display)', wordBreak: 'normal' }}>
                CERTIFICATIONS.
              </h2>
            </motion.div>
          </div>

          {/* Right Column - Credential Wall */}
          <div className="lg:col-span-8 flex flex-col pt-4 lg:pt-0">
            {certifications.map((cert, index) => {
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
                    
                    {/* Number */}
                    <div className="md:col-span-1">
                      <span className="font-bold text-[var(--modern-accent)] mt-1" style={{ fontSize: 'var(--type-body)' }}>
                        {number}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="md:col-span-6 min-w-0">
                      <h3 className="font-bold text-[var(--modern-text)] tracking-tight w-full" style={{ wordBreak: 'normal', fontSize: 'var(--type-subheading)' }}>
                        {cert.name}
                      </h3>
                      <div className="text-[var(--modern-text)] font-medium mt-1" style={{ fontSize: 'var(--type-body)' }}>
                        {cert.issuer}
                      </div>
                    </div>
                    
                    {/* Date */}
                    <div className="md:col-span-3 min-w-0">
                      {cert.date && (
                        <div className="font-mono font-bold tracking-widest text-[var(--modern-muted)] uppercase mt-1 md:mt-2" style={{ fontSize: 'var(--type-caption)' }}>
                          Issued: {cert.date}
                        </div>
                      )}
                    </div>

                    {/* Link */}
                    {cert.credentialUrl && (
                      <div className="md:col-span-2 flex justify-start md:justify-end mt-4 md:mt-0">
                        <a 
                          href={cert.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-12 h-12 rounded-full border border-[var(--modern-border)] flex items-center justify-center bg-white group-hover:bg-[var(--modern-text)] group-hover:border-[var(--modern-text)] transition-colors duration-300 shrink-0 shadow-sm"
                        >
                          <ArrowUpRight className="w-5 h-5 text-[var(--modern-muted)] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
                        </a>
                      </div>
                    )}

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
