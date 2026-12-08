'use client'

import { useState } from 'react'
import type React from 'react'
import { Portfolio } from '@/types/portfolio'
import ProfilePanel from '../panels/ProfilePanel'
import AboutPanel from '../panels/AboutPanel'
import SkillsPanel from '../panels/SkillsPanel'
import ProjectsPanel from '../panels/ProjectsPanel'
import EducationPanel from '../panels/EducationPanel'
import CertificationsPanel from '../panels/CertificationsPanel'
import ExperiencePanel from '../panels/ExperiencePanel'
import SectionsPanel from '../panels/SectionsPanel'
import DesignPanel from '../panels/DesignPanel'
import ContactPanel from '../panels/ContactPanel'
import { Palette, FileText, LayoutTemplate } from 'lucide-react'
import { CopilotTarget } from '@/types/copilot'

interface EditorSidebarProps {
  portfolio: Portfolio
  updatePortfolio: (updater: (prev: Portfolio) => Portfolio, isTyping?: boolean) => void
  openCopilot: (target: CopilotTarget, content: string, onApply: (suggested: string) => void) => void
}

type TabType = 'content' | 'design' | 'sections'

/** One titled card per group of fields, on an 8px spacing scale. */
function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-[#E7EAF0] bg-[#FCFCFD] p-4">
      <h3 className="mb-2 border-b border-[#E7EAF0] pb-2 text-[12px] font-bold uppercase tracking-[0.08em] text-[#344054]">{title}</h3>
      {children}
    </section>
  )
}

export default function EditorSidebar({ portfolio, updatePortfolio, openCopilot }: EditorSidebarProps) {
  const [activeTab, setActiveTab] = useState<TabType>('content')
  
  const hasExperience = portfolio.content.resumeAnalysis.experience && portfolio.content.resumeAnalysis.experience.length > 0
  const hasEducation = portfolio.content.resumeAnalysis.education && portfolio.content.resumeAnalysis.education.length > 0
  const hasCertifications = portfolio.content.resumeAnalysis.certifications && portfolio.content.resumeAnalysis.certifications.length > 0
  const hasProjects = portfolio.content.resumeAnalysis.projects && portfolio.content.resumeAnalysis.projects.length > 0
  const hasSkills = portfolio.content.resumeAnalysis.skills && portfolio.content.resumeAnalysis.skills.length > 0

  return (
    <div className="w-full md:w-[380px] bg-[#FFFFFF] border-r border-[#E7EAF0] flex flex-col h-full shrink-0 z-20">
      
      {/* Editor Navigation */}
      <div className="p-3 border-b border-[#E7EAF0] flex items-center justify-between bg-[#FFFFFF]">
        <div className="flex bg-[#F5F6F8] p-1 rounded-lg w-full gap-1 border border-[#E7EAF0]">
          <button
            onClick={() => setActiveTab('content')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[12px] font-medium rounded-md transition-all ${
              activeTab === 'content' ? 'bg-[#FFFFFF] text-[#172033] shadow-[0_1px_2px_rgba(16,24,40,0.05)]' : 'text-[#667085] hover:text-[#172033]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> Content
          </button>
          <button
            onClick={() => setActiveTab('design')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[12px] font-medium rounded-md transition-all ${
              activeTab === 'design' ? 'bg-[#FFFFFF] text-[#172033] shadow-[0_1px_2px_rgba(16,24,40,0.05)]' : 'text-[#667085] hover:text-[#172033]'
            }`}
          >
            <Palette className="w-3.5 h-3.5" /> Design
          </button>
          <button
            onClick={() => setActiveTab('sections')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[12px] font-medium rounded-md transition-all ${
              activeTab === 'sections' ? 'bg-[#FFFFFF] text-[#172033] shadow-[0_1px_2px_rgba(16,24,40,0.05)]' : 'text-[#667085] hover:text-[#172033]'
            }`}
          >
            <LayoutTemplate className="w-3.5 h-3.5" /> Sections
          </button>
        </div>
      </div>

      {/* Panel Content Area */}
      <div className="flex-1 bg-[#FFFFFF] overflow-y-auto no-scrollbar">
        <div className="p-4 pb-32">
          
          {activeTab === 'content' && (
            <div className="space-y-4">
              <Group title="Identity">
                <ProfilePanel portfolio={portfolio} updatePortfolio={updatePortfolio} openCopilot={openCopilot} />
              </Group>
              <Group title="About">
                <AboutPanel portfolio={portfolio} updatePortfolio={updatePortfolio} openCopilot={openCopilot} />
              </Group>
              {hasExperience && (
                <Group title="Experience">
                  <ExperiencePanel portfolio={portfolio} updatePortfolio={updatePortfolio} />
                </Group>
              )}
              {hasProjects && (
                <Group title="Projects">
                  <ProjectsPanel portfolio={portfolio} updatePortfolio={updatePortfolio} openCopilot={openCopilot} />
                </Group>
              )}
              {hasSkills && (
                <Group title="Skills">
                  <SkillsPanel portfolio={portfolio} updatePortfolio={updatePortfolio} />
                </Group>
              )}
              {hasEducation && (
                <Group title="Education">
                  <EducationPanel portfolio={portfolio} updatePortfolio={updatePortfolio} />
                </Group>
              )}
              {hasCertifications && (
                <Group title="Certifications">
                  <CertificationsPanel portfolio={portfolio} updatePortfolio={updatePortfolio} />
                </Group>
              )}
              <Group title="Contact">
                <ContactPanel portfolio={portfolio} updatePortfolio={updatePortfolio} />
              </Group>
            </div>
          )}

          {activeTab === 'design' && (
            <DesignPanel portfolio={portfolio} updatePortfolio={updatePortfolio} />
          )}

          {activeTab === 'sections' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-[14px] font-semibold text-[#172033] mb-1">Section Layout</h2>
                <p className="text-[12px] text-[#667085] leading-relaxed">
                  Toggle visibility and reorder the sections of your portfolio.
                </p>
              </div>
              <SectionsPanel portfolio={portfolio} updatePortfolio={updatePortfolio} />
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
