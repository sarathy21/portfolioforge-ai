'use client'

import React from 'react'
import { Project } from '@/types/portfolio'
import { motion } from 'motion/react'

interface ProfessionalProjectsProps {
  projects: Project[]
}

export default function ProfessionalProjects({ projects }: ProfessionalProjectsProps) {
  if (!projects || projects.length === 0) return null

  return (
    <div className="w-full flex flex-col">
      {/* Table Header (Optional, but adds to the corporate/tabular feel) */}
      <div className="hidden md:flex w-full px-6 pb-4 border-b-2 border-[var(--prof-text)]">
        <div className="w-1/3 text-xs font-bold tracking-widest text-[var(--prof-muted)] uppercase">Project / Link</div>
        <div className="w-2/3 text-xs font-bold tracking-widest text-[var(--prof-muted)] uppercase">Details & Technology</div>
      </div>

      {projects.map((project, idx) => (
        <motion.div 
          key={project.name}
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.4, delay: idx * 0.1 }}
          className="group flex flex-col md:flex-row w-full py-8 md:py-10 px-6 border-b border-[var(--prof-border)] hover:bg-[var(--prof-surface-hover)] transition-colors duration-300"
        >
          {/* Left: Name and Links */}
          <div className="md:w-1/3 flex flex-col mb-4 md:mb-0 pr-8">
            <h3 className="text-xl font-bold text-[var(--prof-text)] group-hover:text-[var(--prof-accent)] transition-colors duration-300">
              {project.name}
            </h3>
            
            <div className="flex flex-wrap items-center gap-4 mt-4">
              {project.url && (
                <a href={project.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[var(--prof-text-soft)] hover:text-[var(--prof-accent)] transition-colors flex items-center gap-1">
                  View Live ↗
                </a>
              )}
              {project.github && (
                <a href={project.github} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[var(--prof-text-soft)] hover:text-[var(--prof-accent)] transition-colors flex items-center gap-1">
                  Source Code ↗
                </a>
              )}
            </div>
          </div>

          {/* Right: Details and Tech */}
          <div className="md:w-2/3 flex flex-col">
            <p className="text-[var(--prof-text-soft)] leading-relaxed mb-6">
              {project.description}
            </p>
            
            {project.technologies && project.technologies.length > 0 && (
              <div className="flex flex-wrap gap-x-2 gap-y-1">
                {project.technologies.map((tech, i) => (
                  <React.Fragment key={tech}>
                    <span className="text-xs font-bold tracking-widest text-[var(--prof-muted)] uppercase">
                      {tech}
                    </span>
                    {i < project.technologies.length - 1 && (
                      <span className="text-xs text-[var(--prof-border)]">•</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  )
}
