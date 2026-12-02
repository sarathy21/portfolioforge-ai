import PageHeader from '@/components/app/design/PageHeader'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Play, Briefcase, GraduationCap, Code } from 'lucide-react'
import { fetchApi } from '@/lib/api-server'
import { getAuthenticatedUser } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export default async function ResumeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getAuthenticatedUser()
  if (!user) {
    redirect('/login')
  }

  const { id } = await params
  const res = await fetchApi<{ resume: any }>(`/api/resumes/${id}`)
  const resume = res?.resume

  if (!resume) {
    notFound()
  }

  const analysis = (resume.analysis as any) || {}
  const profile = analysis.personal || {}
  const professional = analysis.professional || {}
  const experience = analysis.experience || []
  const education = analysis.education || []
  const projects = analysis.projects || []
  const skills = analysis.skills || {}

  return (
    <div className="space-y-8 max-w-4xl pb-16">
      <Link href="/dashboard/resumes" className="inline-flex items-center text-[13px] font-medium text-slate-500 hover:text-slate-900 transition-colors mb-4">
        <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back to Resumes
      </Link>

      <PageHeader 
        title={resume.original_filename}
        subtitle={`Analyzed on ${new Date(resume.updated_at).toLocaleDateString()}`}
        action={
          <Button className="h-9 px-4 bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition-all">
            <Play className="w-3.5 h-3.5 mr-1.5" /> Create Portfolio
          </Button>
        }
      />

      {resume.status === 'analyzed' ? (
        <div className="space-y-12">
          {/* Profile Section */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">Profile</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-1">NAME</p>
                <p className="text-[14px] font-medium text-slate-900">{profile.name || 'Not found'}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-1">EMAIL</p>
                <p className="text-[14px] text-slate-700">{profile.email || 'Not found'}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-1">LOCATION</p>
                <p className="text-[14px] text-slate-700">{profile.location || 'Not found'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-medium text-slate-500 mb-1">LINKS</p>
                {profile.linkedin && <a href={profile.linkedin} target="_blank" className="text-[13px] text-indigo-600 hover:underline block truncate">LinkedIn</a>}
                {profile.github && <a href={profile.github} target="_blank" className="text-[13px] text-indigo-600 hover:underline block truncate">GitHub</a>}
                {profile.website && <a href={profile.website} target="_blank" className="text-[13px] text-indigo-600 hover:underline block truncate">Website</a>}
              </div>
            </div>
          </section>

          {/* Professional Summary */}
          <section>
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">Professional</h3>
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4">
              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-1">HEADLINE</p>
                <p className="text-[15px] font-medium text-slate-900">{professional.headline || 'Not found'}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-500 mb-1">SUMMARY</p>
                <p className="text-[14px] text-slate-600 leading-relaxed">{professional.summary || 'Not found'}</p>
              </div>
            </div>
          </section>

          {/* Skills */}
          {Object.keys(skills).length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">Skills</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.entries(skills).map(([category, items]: [string, any]) => (
                  <div key={category} className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                    <p className="text-[12px] font-semibold text-slate-900 capitalize mb-3">{category}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {Array.isArray(items) && items.map((skill: string) => (
                        <span key={skill} className="px-2 py-1 bg-slate-100 text-slate-700 text-[11px] font-medium rounded-md">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">Experience</h3>
              <div className="space-y-4">
                {experience.map((exp: any, i: number) => (
                  <div key={i} className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex gap-4">
                    <div className="shrink-0 pt-1 hidden sm:block">
                      <div className="w-8 h-8 rounded bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <Briefcase className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-2">
                        <div>
                          <h4 className="text-[15px] font-semibold text-slate-900">{exp.role}</h4>
                          <p className="text-[13px] text-slate-600">{exp.company} {exp.location ? `• ${exp.location}` : ''}</p>
                        </div>
                        <p className="text-[12px] font-medium text-slate-500 mt-1 sm:mt-0 bg-slate-100 px-2 py-0.5 rounded inline-block w-fit">
                          {exp.startDate} - {exp.endDate}
                        </p>
                      </div>
                      {exp.description && (
                        <p className="text-[13px] text-slate-600 mb-3">{exp.description}</p>
                      )}
                      <ul className="space-y-1.5">
                        {exp.achievements?.map((ach: string, j: number) => (
                          <li key={j} className="text-[13px] text-slate-600 flex items-start gap-2">
                            <span className="text-slate-300 mt-0.5">•</span>
                            <span>{ach}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">Projects</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((proj: any, i: number) => (
                  <div key={i} className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col h-full">
                    <div className="flex items-center gap-2 mb-2">
                      <Code className="w-4 h-4 text-slate-400" />
                      <h4 className="text-[14px] font-semibold text-slate-900">{proj.name}</h4>
                    </div>
                    <p className="text-[13px] text-slate-600 mb-4 flex-1">{proj.description}</p>
                    {proj.technologies && (
                      <div className="flex flex-wrap gap-1.5 mt-auto">
                        {proj.technologies.slice(0, 4).map((tech: string, j: number) => (
                          <span key={j} className="text-[11px] font-medium text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                            {tech}
                          </span>
                        ))}
                        {proj.technologies.length > 4 && (
                          <span className="text-[11px] font-medium text-slate-400 px-1.5 py-0.5">+{proj.technologies.length - 4}</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Education */}
          {education.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">Education</h3>
              <div className="space-y-3">
                {education.map((edu: any, i: number) => (
                  <div key={i} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex items-start gap-3">
                    <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                      <GraduationCap className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-[14px] font-semibold text-slate-900">{edu.degree}</h4>
                      <p className="text-[13px] text-slate-600">{edu.institution}</p>
                      <p className="text-[12px] text-slate-500">{edu.startDate} - {edu.endDate}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="p-8 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-sm">
          This resume has not been fully analyzed yet, or analysis failed. Status: {resume.status}
        </div>
      )}
    </div>
  )
}
