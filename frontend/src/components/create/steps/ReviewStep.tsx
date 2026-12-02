'use client'

import { Button } from '@/components/ui/button'
import { ChevronRight, ShieldCheck } from 'lucide-react'

interface ReviewStepProps {
  analysis: any
  onContinue: () => void
}

export default function ReviewStep({ analysis, onContinue }: ReviewStepProps) {
  if (!analysis) return null

  const p = analysis.personal || {}
  const prof = analysis.professional || {}
  
  const skillsCount = analysis.skills?.length || 0
  const projectsCount = analysis.projects?.length || 0
  const experienceCount = analysis.experience?.length || 0
  const educationCount = analysis.education?.length || 0

  const summaryStats = []
  if (projectsCount > 0) summaryStats.push(`${projectsCount} Projects`)
  if (skillsCount > 0) summaryStats.push(`${skillsCount} Skills`)
  if (educationCount > 0) summaryStats.push(`${educationCount} Education entries`)
  if (experienceCount > 0) summaryStats.push(`${experienceCount} Experience entries`)

  return (
    <div className="p-6 md:p-8 animate-in fade-in slide-in-from-right-4 duration-300 flex flex-col h-full">
      <div className="shrink-0">
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Here's what we found</h2>
        <p className="text-[13px] md:text-[14px] text-slate-500 mt-1">Review the information extracted from your resume.</p>
        
        {summaryStats.length > 0 && (
          <div className="mt-4 inline-flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-md px-3 py-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span className="text-[12px] font-medium text-slate-700">
              {summaryStats.join(' · ')}
            </span>
          </div>
        )}
      </div>

      <div className="mt-8 space-y-6 flex-1 overflow-y-auto pr-2 pb-8">
        
        {/* Profile */}
        <section>
          <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">Profile</h4>
          <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2.5">
            {p.name && <div className="flex items-baseline gap-4"><span className="w-24 shrink-0 text-[12px] text-slate-500">Name</span><span className="text-[13px] font-medium text-slate-900 flex-1 min-w-0">{p.name}</span></div>}
            {p.email && <div className="flex items-baseline gap-4"><span className="w-24 shrink-0 text-[12px] text-slate-500">Email</span><span className="text-[13px] text-slate-700 flex-1 min-w-0 break-all">{p.email}</span></div>}
            {p.location && <div className="flex items-baseline gap-4"><span className="w-24 shrink-0 text-[12px] text-slate-500">Location</span><span className="text-[13px] text-slate-700 flex-1 min-w-0">{p.location}</span></div>}
            {prof.headline && <div className="flex items-baseline gap-4 mt-2 pt-2.5 border-t border-slate-100"><span className="w-24 shrink-0 text-[12px] text-slate-500">Headline</span><span className="text-[13px] text-slate-700 leading-relaxed flex-1 min-w-0">{prof.headline}</span></div>}
            {prof.summary && <div className="flex items-start gap-4 mt-2 pt-2.5 border-t border-slate-100"><span className="w-24 shrink-0 text-[12px] text-slate-500 pt-0.5">Summary</span><span className="text-[13px] text-slate-700 leading-relaxed line-clamp-3 flex-1 min-w-0">{prof.summary}</span></div>}
          </div>
        </section>

        {/* Skills */}
        {skillsCount > 0 && (
          <section>
            <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">Top Skills</h4>
            <div className="flex flex-wrap gap-2">
              {analysis.skills.slice(0, 15).map((s: any, i: number) => (
                <span key={i} className="px-2.5 py-1 bg-slate-100 text-slate-700 text-[12px] rounded-md border border-slate-200">
                  {s.name}
                </span>
              ))}
              {skillsCount > 15 && (
                <span className="px-2.5 py-1 text-slate-500 text-[12px]">+{skillsCount - 15} more</span>
              )}
            </div>
          </section>
        )}

        {/* Projects */}
        {projectsCount > 0 && (
          <section>
            <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">Projects</h4>
            <div className="space-y-2">
              {analysis.projects.slice(0, 3).map((p: any, i: number) => (
                <div key={i} className="bg-white border border-slate-200 rounded-lg p-3">
                  <p className="text-[13px] font-medium text-slate-900">{p.name}</p>
                  <p className="text-[12px] text-slate-500 mt-1 line-clamp-1">{p.description}</p>
                  {p.technologies && p.technologies.length > 0 && (
                    <p className="text-[11px] text-slate-400 mt-2">{p.technologies.slice(0, 5).join(' • ')}</p>
                  )}
                </div>
              ))}
              {projectsCount > 3 && (
                <p className="text-[12px] text-slate-500 text-center py-2 bg-slate-50 rounded-lg border border-slate-100">
                  And {projectsCount - 3} more projects
                </p>
              )}
            </div>
          </section>
        )}

        {/* Experience */}
        {experienceCount > 0 && (
          <section>
            <h4 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">Experience</h4>
            <div className="space-y-2">
              {analysis.experience.slice(0, 2).map((e: any, i: number) => (
                <div key={i} className="bg-white border border-slate-200 rounded-lg p-3 flex justify-between items-start">
                  <div>
                    <p className="text-[13px] font-medium text-slate-900">{e.role}</p>
                    <p className="text-[12px] text-slate-600">{e.company}</p>
                  </div>
                  <span className="text-[11px] text-slate-400 whitespace-nowrap ml-4">{e.duration}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="pt-4 mt-auto border-t border-slate-100 flex items-center justify-between shrink-0 bg-white z-10 pb-4">
        <p className="text-[12px] text-slate-500 hidden md:block">You can edit this data later in the editor.</p>
        <Button onClick={onContinue} className="w-full md:w-auto h-11 md:h-9 bg-slate-950 text-white hover:bg-slate-900 shadow-sm px-6">
          Looks good, continue <ChevronRight className="w-4 h-4 ml-1.5" />
        </Button>
      </div>
    </div>
  )
}
