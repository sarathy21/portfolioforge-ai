'use client'

import { useState, useRef } from 'react'
import { FileText, UploadCloud, ChevronRight, CheckCircle2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { API_BASE_URL } from '@/config/api'

interface SourceStepProps {
  resumes: any[]
  externalError?: string | null
  onSelect: (id: string, analysis: any) => void
  onUploadStart: () => void
  onUploadComplete: (id: string, analysis: any) => void
  onUploadError: (message: string) => void
}

export default function SourceStep({ resumes, externalError, onSelect, onUploadStart, onUploadComplete, onUploadError }: SourceStepProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const analyzedResumes = resumes.filter(r => r.status === 'analyzed' && r.analysis)
  const hasExisting = analyzedResumes.length > 0

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [uploadError, setUploadError] = useState<string | null>(externalError || null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.type !== 'application/pdf') {
      setUploadError('Only PDF files are allowed.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File size must be 5MB or less.')
      return
    }

    setUploadError(null)
    onUploadStart() // Transition UI to loading step

    try {
      // 1. Upload PDF via backend (backend stores it in AWS S3 and creates the resume record)
      const uploadResponse = await fetch(`${API_BASE_URL}/api/resumes/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': file.type,
          'x-file-name': encodeURIComponent(file.name),
        },
        body: file
      })
      if (!uploadResponse.ok) {
        const errData = await uploadResponse.json().catch(() => ({}))
        throw new Error(errData.error || 'Failed to upload PDF')
      }
      const dbData = await uploadResponse.json()
      const resumeId = dbData.resume.id

      // 2. Trigger Analysis
      const analyzeResponse = await fetch(`${API_BASE_URL}/api/resumes/${resumeId}/analyze`, {
        method: 'POST',
      })
      if (!analyzeResponse.ok) {
        const errData = await analyzeResponse.json().catch(() => ({}))
        throw new Error(errData.error || 'Analysis failed')
      }
      const analyzeData = await analyzeResponse.json()

      // Proceed
      onUploadComplete(resumeId, analyzeData.analysis)

    } catch (err: any) {
      onUploadError(err.message || 'Upload process failed')
    }
  }

  return (
    <div className="p-6 md:p-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <h2 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">Create your portfolio</h2>
      <p className="text-[13px] md:text-[14px] text-slate-500 mt-1">Turn your resume into a professional website.</p>

      <div className="mt-8 space-y-6">

        {/* Option 1: Upload */}
        <div className="space-y-3">
          <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Upload a resume</label>
          <div className="border border-slate-200 rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white hover:border-slate-300 transition-colors">
            <div>
              <p className="text-[14px] font-medium text-slate-900">Start with a new PDF resume</p>
              <p className="text-[12px] text-slate-500 mt-0.5">We will extract your skills and experience automatically.</p>
            </div>

            <label className="shrink-0">
              <input
                type="file"
                className="hidden"
                accept="application/pdf"
                onChange={handleFileChange}
                ref={fileInputRef}
              />
              <div className="h-11 md:h-9 px-4 inline-flex items-center justify-center bg-slate-950 text-white text-[13px] font-medium rounded-md hover:bg-slate-900 transition-colors shadow-sm cursor-pointer w-full md:w-auto">
                <UploadCloud className="w-4 h-4 mr-2" />
                Upload resume
              </div>
            </label>
          </div>
          {uploadError && (
            <p className="text-[12px] text-red-600 mt-2 flex items-center"><AlertCircle className="w-3.5 h-3.5 mr-1" />{uploadError}</p>
          )}
        </div>

        {/* Divider */}
        {hasExisting && (
          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
            <div className="relative flex justify-center text-[10px] uppercase font-medium"><span className="bg-white px-3 text-slate-300">Or use existing</span></div>
          </div>
        )}

        {/* Option 2: Existing */}
        {hasExisting && (
          <div className="space-y-3">
            <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Existing resumes</label>
            <div className="space-y-2">
              {analyzedResumes.map(r => (
                <label
                  key={r.id}
                  className={`flex flex-col md:flex-row md:items-center justify-between p-4 border rounded-lg cursor-pointer transition-colors min-h-[44px] ${selectedId === r.id ? 'border-slate-900 bg-slate-50' : 'border-slate-200 hover:bg-slate-50'}`}
                >
                  <div className="flex items-center mb-3 md:mb-0">
                    <input
                      type="radio"
                      name="resumeSelect"
                      className="mr-3 w-4 h-4 text-slate-900 border-slate-300 focus:ring-slate-900"
                      checked={selectedId === r.id}
                      onChange={() => setSelectedId(r.id)}
                    />
                    <FileText className={`w-5 h-5 mr-3 shrink-0 ${selectedId === r.id ? 'text-slate-900' : 'text-slate-400'}`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-[14px] font-medium truncate ${selectedId === r.id ? 'text-slate-900' : 'text-slate-700'}`}>{r.original_filename}</p>
                      <p className="text-[12px] text-slate-500 mt-0.5">Analyzed • {new Date(r.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>

                  {selectedId === r.id && (
                    <Button
                      onClick={() => onSelect(r.id, r.analysis)}
                      className="h-11 md:h-8 px-4 text-[13px] bg-slate-900 text-white hover:bg-slate-800 shrink-0 w-full md:w-auto"
                    >
                      Use this resume <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  )}
                </label>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
