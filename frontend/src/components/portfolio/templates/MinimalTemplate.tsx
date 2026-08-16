'use client'

import React from 'react'
import { Portfolio } from '@/types/portfolio'
import DesignSystem from '../design/DesignSystem'
import MotionReveal from '../design/MotionReveal'
import SectionHeading from '../design/SectionHeading'
import EditorialDivider from '../design/EditorialDivider'
import ProjectRow from '../design/ProjectRow'
import CapabilityGroup from '../design/CapabilityGroup'
import TimelineItem from '../design/TimelineItem'

export default function MinimalTemplate({ portfolio }: { portfolio: Portfolio }) {
  const { specification, resumeAnalysis } = portfolio.content
  const { personal, professional, skills, experience, education, projects, certifications } = resumeAnalysis

  // Setup Sections logic
  const activeSections = [...specification.sections]
    .filter(s => s.enabled)
    .sort((a, b) => a.priority - b.priority)

  const hasExperience = experience && experience.length > 0

  // We filter out experience if there's none (Fresher logic)
  const renderableSections = activeSections.filter(s => {
    if (s.id === 'experience' && !hasExperience) return false
    return true
  })

  // Create a numbering mapping so numbering is dynamic
  let currentSectionIndex = 1
  const sectionNumbers: Record<string, string> = {}
  
  // Hero is not numbered usually, but if it is in sections, we skip numbering it
  renderableSections.forEach(s => {
    if (s.id !== 'hero' && s.id !== 'contact') {
      sectionNumbers[s.id] = (currentSectionIndex++).toString().padStart(2, '0')
    }
  })

  // Group skills by category for capability groups
  const groupedSkills = skills.reduce((acc, skill) => {
    const cat = skill.category || 'Core'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(skill)
    return acc
  }, {} as Record<string, typeof skills>)

  return (
    <div className="minimal-theme min-h-screen font-sans selection:bg-[var(--minimal-text)] selection:text-[var(--minimal-bg)]">
      <DesignSystem mode={specification.theme.mode} accent={specification.theme.accent} />
      
      {/* Top Information Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 p-6 md:p-12 flex justify-between items-center pointer-events-none mix-blend-difference text-white">
        <div className="font-mono text-xs tracking-[0.2em] uppercase pointer-events-auto">
          {personal.name}
        </div>
        <div className="font-mono text-xs tracking-[0.2em] uppercase pointer-events-auto opacity-50">
          AVAILABLE
        </div>
      </header>

      <main className="pt-32 pb-24 px-6 md:px-12 max-w-[1920px] mx-auto w-full flex flex-col items-center">
        <div className="w-full max-w-7xl">
          
          {renderableSections.map(section => {
            switch (section.id) {
              case 'hero':
                return (
                  <div key={section.id} id={section.id} className="min-h-[70vh] flex flex-col justify-center">
                    <MotionReveal direction="up">
                      <div className="text-xs font-mono tracking-[0.2em] uppercase text-[var(--minimal-muted)] mb-8 md:mb-12">
                        {professional.headline || 'Professional Portfolio'}
                      </div>
                    </MotionReveal>
                    
                    <MotionReveal direction="up" delay={0.1}>
                      <h1 className="text-6xl md:text-8xl lg:text-[10rem] font-light tracking-tighter leading-[0.85] uppercase -ml-1 md:-ml-2 break-words">
                        {personal.name}
                      </h1>
                    </MotionReveal>

                    <div className="mt-16 md:mt-32 max-w-2xl">
                      <MotionReveal direction="up" delay={0.2}>
                        <p className="text-xl md:text-2xl font-light leading-relaxed text-[var(--minimal-muted)]">
                          {professional.summary}
                        </p>
                      </MotionReveal>
                    </div>
                  </div>
                )

              case 'about':
                return (
                  <div key={section.id} id={section.id} className="w-full">
                    <EditorialDivider />
                    <SectionHeading number={sectionNumbers[section.id]} title="Capabilities" />
                    
                    <div className="flex flex-col md:flex-row gap-16 md:gap-32 w-full">
                      {/* Left: Optional extra summary or empty space for editorial layout */}
                      <div className="md:w-1/3">
                        <MotionReveal direction="up">
                          <p className="text-lg text-[var(--minimal-muted)] font-light leading-relaxed">
                            {professional.summary ? 'A focused technical approach driven by the following core competencies.' : 'Core technical competencies.'}
                          </p>
                        </MotionReveal>
                      </div>

                      {/* Right: Capability Groups */}
                      <div className="md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-16">
                        {Object.entries(groupedSkills).map(([category, catSkills], index) => (
                          <CapabilityGroup 
                            key={category} 
                            category={category} 
                            skills={catSkills} 
                            index={index} 
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )

              case 'projects':
                return (
                  <div key={section.id} id={section.id} className="w-full">
                    <EditorialDivider />
                    <SectionHeading number={sectionNumbers[section.id]} title="Selected Work" />
                    <div className="w-full flex flex-col">
                      {projects.map((project, index) => (
                        <ProjectRow key={project.name} project={project} index={index} />
                      ))}
                    </div>
                  </div>
                )

              case 'experience':
                if (!hasExperience) return null
                return (
                  <div key={section.id} id={section.id} className="w-full">
                    <EditorialDivider />
                    <SectionHeading number={sectionNumbers[section.id]} title="Experience" />
                    <div className="w-full flex flex-col">
                      {experience.map((exp, index) => (
                        <TimelineItem 
                          key={`${exp.company}-${index}`}
                          title={exp.company}
                          subtitle={exp.role}
                          dateLeft={exp.startDate}
                          dateRight={exp.endDate}
                          description={exp.description}
                          highlights={exp.achievements}
                        />
                      ))}
                    </div>
                  </div>
                )

              case 'education':
                return (
                  <div key={section.id} id={section.id} className="w-full">
                    <EditorialDivider />
                    <SectionHeading number={sectionNumbers[section.id]} title="Education" />
                    <div className="w-full flex flex-col">
                      {education.map((edu, index) => (
                        <TimelineItem 
                          key={`${edu.institution}-${index}`}
                          title={edu.institution}
                          subtitle={edu.degree ? `${edu.degree}${edu.field ? ` in ${edu.field}` : ''}` : (edu.field || 'Education')}
                          dateLeft={edu.startDate}
                          dateRight={edu.endDate}
                        />
                      ))}
                    </div>
                  </div>
                )

              case 'certifications':
                if (!certifications || certifications.length === 0) return null
                return (
                  <div key={section.id} id={section.id} className="w-full">
                    <EditorialDivider />
                    <SectionHeading number={sectionNumbers[section.id]} title="Certifications" />
                    <div className="w-full flex flex-col">
                      {certifications.map((cert, index) => (
                        <TimelineItem 
                          key={`${cert.name}-${index}`}
                          title={cert.name}
                          subtitle={cert.issuer || 'Certification'}
                          dateLeft={cert.date}
                        />
                      ))}
                    </div>
                  </div>
                )

              case 'contact':
                return (
                  <div key={section.id} id={section.id} className="w-full">
                    <EditorialDivider className="md:py-32" />
                    <div className="min-h-[50vh] flex flex-col justify-center items-center text-center">
                      <MotionReveal direction="up">
                        <h2 className="text-5xl md:text-7xl lg:text-[8rem] font-light tracking-tighter leading-[0.85] uppercase mb-12">
                          Let&apos;s<br />Build<br />Something.
                        </h2>
                      </MotionReveal>
                      
                      <MotionReveal direction="up" delay={0.1}>
                        <div className="flex flex-wrap justify-center gap-8 md:gap-16 mt-8">
                          {personal.email && (
                            <a href={`mailto:${personal.email}`} className="text-sm font-mono tracking-widest uppercase hover:text-[var(--minimal-accent)] transition-colors">
                              Email ↗
                            </a>
                          )}
                          {personal.linkedin && (
                            <a href={personal.linkedin} target="_blank" rel="noopener noreferrer" className="text-sm font-mono tracking-widest uppercase hover:text-[var(--minimal-accent)] transition-colors">
                              LinkedIn ↗
                            </a>
                          )}
                          {personal.github && (
                            <a href={personal.github} target="_blank" rel="noopener noreferrer" className="text-sm font-mono tracking-widest uppercase hover:text-[var(--minimal-accent)] transition-colors">
                              GitHub ↗
                            </a>
                          )}
                          {personal.website && (
                            <a href={personal.website} target="_blank" rel="noopener noreferrer" className="text-sm font-mono tracking-widest uppercase hover:text-[var(--minimal-accent)] transition-colors">
                              Website ↗
                            </a>
                          )}
                        </div>
                      </MotionReveal>
                    </div>
                  </div>
                )

              default:
                return null
            }
          })}

        </div>
      </main>

      {/* Footer */}
      <footer className="w-full px-6 md:px-12 pb-12 pt-24 max-w-[1920px] mx-auto flex flex-col md:flex-row justify-between items-end gap-8 opacity-50">
        <div className="font-mono text-xs tracking-widest uppercase">
          © {new Date().getFullYear()} {personal.name}
        </div>
        <div className="font-mono text-xs tracking-widest uppercase">
          Designed with PortfolioForge
        </div>
      </footer>
    </div>
  )
}
