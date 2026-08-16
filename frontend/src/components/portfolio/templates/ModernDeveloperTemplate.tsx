'use client'

import React, { useState, useEffect } from 'react'
import { Portfolio } from '@/types/portfolio'
import DesignSystemModern from '../design-modern/DesignSystemModern'
import ModernHero from '../design-modern/ModernHero'
import ModernAbout from '../design-modern/ModernAbout'
import ModernSkills from '../design-modern/ModernSkills'
import ModernProjectShowcase from '../design-modern/ModernProjectShowcase'
import ModernExperience from '../design-modern/ModernExperience'
import ModernEducation from '../design-modern/ModernEducation'
import ModernCertifications from '../design-modern/ModernCertifications'
import ModernContact from '../design-modern/ModernContact'

import { motion, AnimatePresence } from 'motion/react'
import { Menu, X } from 'lucide-react'

export default function ModernDeveloperTemplate({ portfolio }: { portfolio: Portfolio }) {
  const { specification, resumeAnalysis } = portfolio.content
  const theme = specification.theme
  
  const [activeSection, setActiveSection] = useState('hero')
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // Extract enabled sections based on specification ordering and data availability
  const availableSections = specification.sections
    .filter(s => s.enabled)
    .filter(s => {
      if (s.id === 'experience' && (!resumeAnalysis.experience || resumeAnalysis.experience.length === 0)) return false
      if (s.id === 'education' && (!resumeAnalysis.education || resumeAnalysis.education.length === 0)) return false
      if (s.id === 'certifications' && (!resumeAnalysis.certifications || resumeAnalysis.certifications.length === 0)) return false
      if (s.id === 'projects' && (!resumeAnalysis.projects || resumeAnalysis.projects.length === 0)) return false
      if (s.id === 'skills' && (!resumeAnalysis.skills || resumeAnalysis.skills.length === 0)) return false
      if (s.id === 'about' && !resumeAnalysis.professional.summary) return false
      return true
    })

  // Navigation Links
  const navLinks = availableSections.map(s => ({
    id: s.id,
    label: s.id.charAt(0).toUpperCase() + s.id.slice(1)
  }))
  // Force Hero at the top implicitly if not in links
  if (!navLinks.find(l => l.id === 'hero')) {
    navLinks.unshift({ id: 'hero', label: 'Home' })
  }
  // Force Contact if not in links but personal data has contact
  if (!navLinks.find(l => l.id === 'contact') && (resumeAnalysis.personal.email || resumeAnalysis.personal.linkedin)) {
    navLinks.push({ id: 'contact', label: 'Contact' })
  }

  // Handle scroll spy and header background
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
      
      const sections = navLinks.map(link => document.getElementById(link.id))
      const scrollPosition = window.scrollY + window.innerHeight / 3
      
      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i]
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(section.id)
          break
        }
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll() // init
    return () => window.removeEventListener('scroll', handleScroll)
  }, [navLinks])

  return (
    <div className={`modern-theme min-h-screen relative font-sans transition-colors duration-500 overflow-x-hidden w-full`} style={{ containerType: 'inline-size', containerName: 'portfolio' }}>
      <DesignSystemModern theme={theme} />
      
      {/* Desktop & Mobile Navigation Header */}
      <header 
        className={`fixed top-0 left-0 right-0 z-50 bg-white border-b border-[var(--modern-border)] h-[72px] flex items-center transition-all duration-300 shadow-sm`}
      >
        <div className="portfolio-container flex items-center justify-between w-full">
          <a href="#hero" className="font-black tracking-tight text-[var(--modern-text)] group modern-theme-serif" style={{ fontSize: 'var(--type-section-title)' }}>
             {resumeAnalysis.personal.name ? resumeAnalysis.personal.name.toUpperCase() : 'PORTFOLIO'}
             <span className="text-[var(--modern-accent)]">.</span>
          </a>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.filter(l => l.id !== 'hero').map((link) => (
              <a 
                key={link.id} 
                href={`#${link.id}`}
                className={`font-bold tracking-[0.15em] uppercase transition-all duration-300 relative py-2 ${
                  activeSection === link.id ? 'text-[var(--modern-text)]' : 'text-[var(--modern-muted)] hover:text-[var(--modern-text)]'
                }`}
                style={{ fontSize: 'var(--type-caption)' }}
              >
                {link.label}
                {activeSection === link.id && (
                  <motion.div 
                    layoutId="activeSectionIndicator"
                    className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-[var(--modern-accent)]"
                  />
                )}
              </a>
            ))}
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 -mr-2 text-slate-600 hover:text-slate-900 transition-colors"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Mobile Navigation Sheet */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-[60] md:hidden"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 bottom-0 w-[280px] bg-white z-[70] md:hidden shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-slate-100">
                <span className="font-bold text-slate-900" style={{ fontSize: 'var(--type-body)' }}>Menu</span>
                <button 
                  onClick={() => setMenuOpen(false)}
                  className="p-2 -mr-2 text-slate-400 hover:text-slate-900 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="flex flex-col py-4 overflow-y-auto">
                {navLinks.map((link) => (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={() => setMenuOpen(false)}
                    className={`px-8 py-4 font-black tracking-[0.2em] uppercase transition-colors min-h-[44px] flex items-center ${
                      activeSection === link.id 
                        ? 'text-[var(--modern-text)] bg-[var(--modern-surface-hover)] border-l-2 border-[var(--modern-accent)]' 
                        : 'text-[var(--modern-muted)] hover:text-[var(--modern-text)] hover:bg-[var(--modern-surface-hover)] border-l-2 border-transparent'
                    }`}
                    style={{ fontSize: 'var(--type-label)' }}
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <main>
        {/* Sections mapped in standard structural order, conditionally rendered. */}
        
        {/* 1. Hero (Light) */}
        <section id="hero" className="w-full">
          <ModernHero 
            personal={resumeAnalysis.personal} 
            professional={resumeAnalysis.professional}
            skills={resumeAnalysis.skills}
            experience={resumeAnalysis.experience}
            projects={resumeAnalysis.projects}
            certifications={resumeAnalysis.certifications}
          />
        </section>

        {/* 2. About (Light) */}
        {availableSections.find(s => s.id === 'about') && (
          <section id="about" className="w-full">
            <ModernAbout personal={resumeAnalysis.personal} professional={resumeAnalysis.professional} />
          </section>
        )}

        {/* 3. Skills (Light) */}
        {availableSections.find(s => s.id === 'skills') && (
          <section id="skills" className="w-full">
            <ModernSkills skills={resumeAnalysis.skills} />
          </section>
        )}

        {/* 4. Projects (Light) */}
        {availableSections.find(s => s.id === 'projects') && (
          <section id="projects" className="w-full">
            <ModernProjectShowcase projects={resumeAnalysis.projects} />
          </section>
        )}

        {/* 5. Experience (Light) */}
        {availableSections.find(s => s.id === 'experience') && (
          <section id="experience" className="w-full">
            <ModernExperience experience={resumeAnalysis.experience} />
          </section>
        )}

        {/* 6. Education (Light) */}
        {availableSections.find(s => s.id === 'education') && (
          <section id="education" className="w-full">
            <ModernEducation education={resumeAnalysis.education} />
          </section>
        )}

        {/* 7. Certifications (Light) */}
        {availableSections.find(s => s.id === 'certifications') && (
          <section id="certifications" className="w-full">
            <ModernCertifications certifications={resumeAnalysis.certifications} />
          </section>
        )}

        {/* 8. Contact & Footer (Light) */}
        {navLinks.find(s => s.id === 'contact') && (
          <section id="contact" className="w-full">
            <ModernContact personal={resumeAnalysis.personal} navLinks={navLinks} />
          </section>
        )}
        
      </main>
    </div>
  )
}
