'use client'

import React, { useState, useEffect } from 'react'
import { Portfolio } from '@/types/portfolio'
import DesignSystemProfessional from '../design-professional/DesignSystemProfessional'
import ProfessionalHero from '../design-professional/ProfessionalHero'
import ProfessionalProjects from '../design-professional/ProfessionalProjects'
import ProfessionalExperience from '../design-professional/ProfessionalExperience'
import ProfessionalSkills from '../design-professional/ProfessionalSkills'
import { motion } from 'motion/react'

export default function ProfessionalTemplate({ portfolio }: { portfolio: Portfolio }) {
  const { specification, resumeAnalysis } = portfolio.content
  const { personal, professional, projects, experience, skills, education } = resumeAnalysis

  const [scrolled, setScrolled] = useState(false)

  // Handle subtle nav shadow on scroll
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const activeSections = [...specification.sections]
    .filter(s => s.enabled)
    .sort((a, b) => a.priority - b.priority)

  const hasExperience = experience && experience.length > 0
  
  const navSections = activeSections.filter(s => {
    if (s.id === 'experience' && !hasExperience) return false
    return true
  })

  // Reusable structured heading
  const SectionHeader = ({ title, subtitle }: { title: string, subtitle?: string }) => (
    <div className="flex flex-col mb-16 text-center">
      <h2 className="text-3xl font-bold tracking-tight text-[var(--prof-text)]">{title}</h2>
      {subtitle && (
        <p className="text-sm font-medium tracking-widest text-[var(--prof-muted)] uppercase mt-3">
          {subtitle}
        </p>
      )}
      <div className="w-12 h-1 bg-[var(--prof-accent)] mx-auto mt-6" />
    </div>
  )

  return (
    <div className="professional-theme min-h-screen flex flex-col font-sans selection:bg-[var(--prof-text-soft)] selection:text-[var(--prof-bg)]">
      <DesignSystemProfessional mode={specification.theme.mode} accent={specification.theme.accent} />
      
      {/* Corporate Header */}
      <header 
        className={`sticky top-0 z-50 w-full transition-all duration-300 bg-[var(--prof-bg)] ${scrolled ? 'shadow-sm border-b border-[var(--prof-border)] py-4' : 'py-6'}`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
          <div className="flex flex-col">
            <a href="#" className="font-bold text-xl tracking-tight text-[var(--prof-text)]">
              {personal.name}
            </a>
          </div>
          
          <nav className="hidden md:flex items-center gap-8">
            {navSections.filter(s => s.id !== 'hero').map(section => (
              <a 
                key={section.id} 
                href={`#${section.id}`}
                className="text-xs font-bold uppercase tracking-widest text-[var(--prof-text-soft)] hover:text-[var(--prof-accent)] transition-colors"
              >
                {section.id}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full flex flex-col items-center">
        
        {navSections.map((section) => {
          switch (section.id) {
            case 'hero':
              return (
                <section key={section.id} id={section.id} className="w-full max-w-7xl mx-auto px-6 lg:px-12 border-b border-[var(--prof-border)]">
                  <ProfessionalHero personal={personal} professional={professional} />
                </section>
              )

            case 'experience':
              if (!hasExperience) return null
              return (
                <section key={section.id} id={section.id} className="w-full bg-[var(--prof-surface)] border-b border-[var(--prof-border)] py-24 scroll-mt-20">
                  <div className="max-w-7xl mx-auto px-6 lg:px-12">
                    <SectionHeader title="Professional Experience" subtitle="Career History" />
                    <ProfessionalExperience experience={experience} />
                  </div>
                </section>
              )

            case 'projects':
              return (
                <section key={section.id} id={section.id} className="w-full py-24 scroll-mt-20">
                  <div className="max-w-7xl mx-auto px-6 lg:px-12">
                    <SectionHeader title="Featured Engagements" subtitle="Selected Projects" />
                    <ProfessionalProjects projects={projects} />
                  </div>
                </section>
              )

            case 'skills':
              return (
                <section key={section.id} id={section.id} className="w-full bg-[var(--prof-surface)] border-y border-[var(--prof-border)] py-24 scroll-mt-20">
                  <div className="max-w-7xl mx-auto px-6 lg:px-12">
                    <SectionHeader title="Core Competencies" subtitle="Technical Expertise" />
                    <ProfessionalSkills skills={skills} />
                  </div>
                </section>
              )

            case 'education':
            case 'certifications':
              const items = section.id === 'education' ? education : (resumeAnalysis.certifications || [])
              if (!items || items.length === 0) return null
              
              return (
                <section key={section.id} id={section.id} className="w-full py-24 scroll-mt-20">
                  <div className="max-w-7xl mx-auto px-6 lg:px-12">
                    <SectionHeader title={section.id === 'education' ? 'Academic Background' : 'Certifications'} />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                      {items.map((item: { institution?: string, name?: string, degree?: string | null, field?: string | null, issuer?: string | null, startDate?: string | null, endDate?: string | null, date?: string | null }, idx) => (
                        <motion.div 
                          key={idx}
                          initial={{ opacity: 0, y: 15 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: idx * 0.1 }}
                          className="flex flex-col p-8 border border-[var(--prof-border)] rounded-[var(--prof-radius)] bg-[var(--prof-bg)]"
                        >
                          <h4 className="text-lg font-bold text-[var(--prof-text)] mb-2">
                            {item.institution || item.name}
                          </h4>
                          <p className="text-[var(--prof-text-soft)] font-medium">
                            {item.degree ? `${item.degree} in ${item.field}` : (item.issuer || item.field)}
                          </p>
                          {(item.startDate || item.date) && (
                            <p className="text-sm font-semibold tracking-widest text-[var(--prof-muted)] uppercase mt-4">
                              {item.startDate ? `${item.startDate} — ${item.endDate || 'Present'}` : item.date}
                            </p>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </div>
                </section>
              )

            default:
              return null
          }
        })}

      </main>

      {/* Corporate Footer */}
      <footer className="w-full py-12 border-t border-[var(--prof-border)] bg-[var(--prof-bg)]">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <p className="font-bold text-[var(--prof-text)]">{personal.name}</p>
            <p className="text-sm text-[var(--prof-muted)] mt-1">{professional.headline}</p>
          </div>
          
          <p className="text-sm font-medium tracking-widest text-[var(--prof-muted)] uppercase">
            &copy; {new Date().getFullYear()} All Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
