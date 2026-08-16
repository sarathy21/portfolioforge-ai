'use client'

import React from 'react'
import { motion } from 'motion/react'
import { ResumeAnalysis } from '@/types/portfolio'
import { FolderOpen, ArrowUpRight } from 'lucide-react'
import { usePortfolioAnalytics } from '../AnalyticsProvider'

export default function ModernProjectShowcase({ projects }: { projects: ResumeAnalysis['projects'] }) {
  const { track } = usePortfolioAnalytics()

  if (!projects || projects.length === 0) return null

  return (
    <div className="w-full bg-white py-24 md:py-32 relative" id="projects">
      <div className="portfolio-container">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="mb-24"
        >
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--modern-bg)] border border-[var(--modern-border)] text-[var(--modern-muted)] font-bold uppercase tracking-widest mb-6 shadow-sm" style={{ fontSize: 'var(--type-label)' }}>
            <FolderOpen className="w-3.5 h-3.5" /> Selected Works
          </span>
          <h2 className="font-black tracking-tight text-[var(--modern-text)] leading-[1.1] modern-theme-serif" style={{ fontSize: 'var(--type-section-display)', wordBreak: 'normal' }}>
            PROJECTS.
          </h2>
        </motion.div>

        {/* ALL PROJECTS (Editorial Rows) */}
        <div className="border-t border-[var(--modern-border)]">
          {projects.map((project, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <a 
                href={project.url || project.github || '#'}
                target={project.url || project.github ? "_blank" : undefined}
                rel="noopener noreferrer"
                onClick={() => track('project_click', { project: project.name, type: 'row' })}
                className="group flex flex-col md:flex-row md:items-center justify-between py-8 md:py-10 border-b border-[var(--modern-border)] hover:bg-[var(--modern-surface-soft)] transition-colors duration-300 relative overflow-hidden"
              >
                
                <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-8 lg:gap-16 mb-4 md:mb-0 md:w-2/3 relative z-10 min-w-0">
                  <span className="font-bold text-[var(--modern-accent)] shrink-0 mt-1" style={{ fontSize: 'var(--type-body)' }}>
                    {(index + 1).toString().padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-[var(--modern-text)] mb-2 group-hover:text-[var(--modern-accent)] group-hover:translate-x-1 transition-all duration-300 inline-block w-full" style={{ wordBreak: 'normal', fontSize: 'var(--type-subheading)' }}>
                      {project.name}
                    </h3>
                    <p className="text-[var(--modern-secondary)]" style={{ fontSize: 'var(--type-body)' }}>
                      {project.description}
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-col md:flex-row md:items-center justify-between md:w-1/3 md:justify-end gap-6 mt-4 md:mt-0">
                  <div className="flex flex-wrap items-center gap-3">
                    {project.technologies?.slice(0, 3).map((t, idx) => (
                      <span key={idx} className="font-medium text-[var(--modern-muted)] uppercase tracking-wider" style={{ fontSize: 'var(--type-caption)' }}>
                        {t}{idx < 2 && idx < (project.technologies?.length || 0) - 1 ? ',' : ''}
                      </span>
                    ))}
                  </div>
                  
                  <div className="w-10 h-10 rounded-full border border-[var(--modern-border)] flex items-center justify-center bg-white group-hover:bg-[var(--modern-text)] group-hover:border-[var(--modern-text)] transition-colors duration-300 shrink-0 shadow-sm ml-auto md:ml-0">
                    <ArrowUpRight className="w-4 h-4 text-[var(--modern-muted)] group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300" />
                  </div>
                </div>
              </a>
            </motion.div>
          ))}
        </div>

      </div>
    </div>
  )
}
