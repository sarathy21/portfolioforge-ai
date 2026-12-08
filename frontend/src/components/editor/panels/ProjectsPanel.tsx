'use client'

import { Portfolio } from '@/types/portfolio'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Trash2, Plus, Star } from 'lucide-react'
import CopilotTrigger from '../copilot/CopilotTrigger'
import { CopilotTarget } from '@/types/copilot'
import ImageUploadField from '../ImageUploadField'

interface PanelProps {
  portfolio: Portfolio
  updatePortfolio: (updater: (prev: Portfolio) => Portfolio) => void
  openCopilot?: (target: CopilotTarget, content: string, onApply: (suggested: string) => void) => void
}

export default function ProjectsPanel({ portfolio, updatePortfolio, openCopilot }: PanelProps) {
  const { projects } = portfolio.content.resumeAnalysis
  const { featuredProjects } = portfolio.content.specification

  const handleUpdate = (idx: number, field: string, value: string | null | string[]) => {
    updatePortfolio(prev => {
      const next = { ...prev }
      next.content.resumeAnalysis.projects[idx] = {
        ...next.content.resumeAnalysis.projects[idx],
        [field]: value
      }
      return next
    })
  }

  const handleDelete = (idx: number) => {
    if (confirm('Remove this project?')) {
      updatePortfolio(prev => {
        const next = { ...prev }
        const projName = next.content.resumeAnalysis.projects[idx].name
        // Remove from featured if exists
        next.content.specification.featuredProjects = next.content.specification.featuredProjects.filter(p => p !== projName)
        // Remove project
        next.content.resumeAnalysis.projects.splice(idx, 1)
        return next
      })
    }
  }

  const handleAdd = () => {
    updatePortfolio(prev => {
      const next = { ...prev }
      const newName = `New Project ${Date.now()}`
      next.content.resumeAnalysis.projects.unshift({
        name: newName,
        description: '',
        technologies: [],
        url: null,
        github: null
      })
      return next
    })
  }

  const toggleFeatured = (name: string, isFeatured: boolean) => {
    updatePortfolio(prev => {
      const next = { ...prev }
      if (isFeatured) {
        next.content.specification.featuredProjects = next.content.specification.featuredProjects.filter(p => p !== name)
      } else {
        if (!next.content.specification.featuredProjects.includes(name)) {
          next.content.specification.featuredProjects.push(name)
        }
      }
      return next
    })
  }

  return (
    <div className="space-y-6 pt-2">
      <Button variant="outline" size="sm" onClick={handleAdd} className="w-full border-[#DDE1E8] text-[#344054] hover:bg-[#F7F8FA]">
        <Plus className="w-4 h-4 mr-2" /> Add Project
      </Button>

      <div className="space-y-6">
        {projects.map((proj, idx) => {
          const isFeatured = featuredProjects.includes(proj.name)

          return (
            <div key={idx} className={`p-4 border rounded-xl space-y-4 bg-[#FFFFFF] relative group transition-colors shadow-[0_1px_3px_rgba(16,24,40,0.02)] ${isFeatured ? 'border-[#4F46E5] ring-1 ring-[#4F46E5]/20 bg-[#EEF2FF]' : 'border-[#E7EAF0]'}`}>
              <button 
                onClick={() => handleDelete(idx)}
                className="absolute top-3 right-3 p-2 text-[#98A2B3] hover:text-[#EF4444] hover:bg-[#FEF2F2] rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-3 pr-8">
                <Switch 
                  checked={isFeatured} 
                  onCheckedChange={() => toggleFeatured(proj.name, isFeatured)} 
                />
                <Label className="flex items-center gap-1.5 cursor-pointer text-sm" onClick={() => toggleFeatured(proj.name, isFeatured)}>
                  <Star className={`w-4 h-4 ${isFeatured ? 'fill-primary text-primary' : 'text-muted-foreground'}`} />
                  Featured Project
                </Label>
              </div>

              <div className="space-y-2">
                <Label>Project Name</Label>
                <Input value={proj.name} onChange={e => {
                  // We need to update featuredProjects if the name changes
                  const oldName = proj.name;
                  const newName = e.target.value;
                  updatePortfolio(prev => {
                    const next = { ...prev }
                    if (next.content.specification.featuredProjects.includes(oldName)) {
                      next.content.specification.featuredProjects = next.content.specification.featuredProjects.map(p => p === oldName ? newName : p)
                    }
                    next.content.resumeAnalysis.projects[idx].name = newName
                    return next
                  })
                }} />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Description</Label>
                  {openCopilot && (
                    <CopilotTrigger 
                      label="Improve Description"
                      onClick={() => openCopilot('project', proj.description || '', (val) => handleUpdate(idx, 'description', val))} 
                    />
                  )}
                </div>
                <Textarea 
                  value={proj.description || ''} 
                  onChange={e => handleUpdate(idx, 'description', e.target.value || null)} 
                  className="h-20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Live URL</Label>
                  <Input value={proj.url || ''} onChange={e => handleUpdate(idx, 'url', e.target.value || null)} placeholder="https://..." />
                </div>
                <div className="space-y-2">
                  <Label>GitHub URL</Label>
                  <Input value={proj.github || ''} onChange={e => handleUpdate(idx, 'github', e.target.value || null)} placeholder="https://github.com/..." />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Technologies (comma separated)</Label>
                <Input 
                  value={(proj.technologies || []).join(', ')} 
                  onChange={e => handleUpdate(idx, 'technologies', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} 
                  placeholder="React, TypeScript, Tailwind"
                />
              </div>

              <ImageUploadField
                label="Cover image"
                value={proj.image}
                alt={proj.imageAlt}
                onChange={(url) => handleUpdate(idx, 'image', url)}
                onAltChange={(alt) => handleUpdate(idx, 'imageAlt', alt)}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
