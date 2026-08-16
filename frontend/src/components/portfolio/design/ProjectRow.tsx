import React from 'react'
import { Project } from '@/types/portfolio'
import MotionReveal from './MotionReveal'
import Link from 'next/link'

interface ProjectRowProps {
  project: Project
  index: number
}

export default function ProjectRow({ project, index }: ProjectRowProps) {
  const formattedIndex = (index + 1).toString().padStart(2, '0')

  return (
    <div className="group relative w-full py-12 md:py-16 border-b border-[var(--minimal-border)] last:border-b-0">
      <div className="flex flex-col lg:flex-row lg:items-start gap-8 lg:gap-16">
        
        {/* Left Column: Number & Tech */}
        <div className="lg:w-1/4 flex flex-col gap-6">
          <MotionReveal direction="up">
            <span className="text-sm font-mono tracking-widest text-[var(--minimal-muted)]">
              {formattedIndex}
            </span>
          </MotionReveal>
          
          <MotionReveal direction="up" delay={0.1}>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {project.technologies.map(tech => (
                <span key={tech} className="text-xs font-medium tracking-wide text-[var(--minimal-muted)] uppercase">
                  {tech}
                </span>
              ))}
            </div>
          </MotionReveal>
        </div>

        {/* Right Column: Title, Desc, Links */}
        <div className="lg:w-3/4 flex flex-col gap-6">
          <MotionReveal direction="up" delay={0.1}>
            <h3 className="text-2xl md:text-4xl font-light tracking-tight text-[var(--minimal-text)] group-hover:text-[var(--minimal-accent)] transition-colors duration-500">
              {project.name}
            </h3>
          </MotionReveal>
          
          {project.description && (
            <MotionReveal direction="up" delay={0.2}>
              <p className="text-base md:text-lg text-[var(--minimal-muted)] font-light leading-relaxed max-w-2xl">
                {project.description}
              </p>
            </MotionReveal>
          )}
          
          {(project.url || project.github) && (
            <MotionReveal direction="up" delay={0.3}>
              <div className="flex items-center gap-6 mt-4">
                {project.url && (
                  <a 
                    href={project.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm font-medium tracking-wide hover:text-[var(--minimal-accent)] transition-colors inline-flex items-center gap-2 group/link"
                  >
                    VIEW PROJECT
                    <span className="group-hover/link:translate-x-1 group-hover/link:-translate-y-1 transition-transform">↗</span>
                  </a>
                )}
                {project.github && (
                  <a 
                    href={project.github} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm font-medium tracking-wide text-[var(--minimal-muted)] hover:text-[var(--minimal-text)] transition-colors inline-flex items-center gap-2"
                  >
                    GITHUB
                  </a>
                )}
              </div>
            </MotionReveal>
          )}
        </div>
      </div>
      
      {/* Subtle background hover effect */}
      <div className="absolute inset-0 bg-[var(--minimal-surface)] opacity-0 group-hover:opacity-100 -z-10 transition-opacity duration-700 pointer-events-none -mx-4 md:-mx-8 rounded-2xl" />
    </div>
  )
}
