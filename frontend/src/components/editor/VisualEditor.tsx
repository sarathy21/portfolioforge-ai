'use client'

import { useState, useEffect } from 'react'
import { Portfolio } from '@/types/portfolio'
import { createClient } from '@/utils/supabase/client'
import { Settings2, ExternalLink, CheckCircle2, Copy } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

import { useEditorState } from './useEditorState'
import { API_BASE_URL } from '@/config/api'
import EditorToolbar from './components/EditorToolbar'
import EditorSidebar from './components/EditorSidebar'
import EditorPreviewFrame from './components/EditorPreviewFrame'
import TemplateFactory from '../portfolio/TemplateFactory'
import CopilotSheet from './copilot/CopilotSheet'
import { CopilotTarget } from '@/types/copilot'

export default function VisualEditor({ initialPortfolio }: { initialPortfolio: Portfolio }) {
  
  const {
    workingPortfolio,
    savedPortfolio,
    updatePortfolio,
    isDirty,
    markSaved,
    canUndo,
    canRedo,
    handleUndo,
    handleRedo
  } = useEditorState(initialPortfolio)

  const [saveStatus, setSaveStatus] = useState<'saved' | 'unsaved' | 'saving' | 'error'>('saved')
  const [isPublishing, setIsPublishing] = useState(false)
  const [token, setToken] = useState<string>('')
  
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit') // For mobile layout
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  
  const [shareDialogOpen, setShareDialogOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  // Copilot State
  const [copilotOpen, setCopilotOpen] = useState(false)
  const [copilotTarget, setCopilotTarget] = useState<CopilotTarget>('portfolio')
  const [copilotContent, setCopilotContent] = useState<string>('')
  const [copilotOnApply, setCopilotOnApply] = useState<(suggested: string) => void>(() => () => {})

  const openCopilot = (target: CopilotTarget, content: string, onApply: (suggested: string) => void) => {
    setCopilotTarget(target)
    setCopilotContent(content)
    setCopilotOnApply(() => onApply)
    setCopilotOpen(true)
  }

  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setToken(data.session.access_token)
      }
    })
  }, [supabase.auth])

  // Sync dirty state to status string
  useEffect(() => {
    if (saveStatus === 'saving') return
    const timer = setTimeout(() => {
      if (isDirty) setSaveStatus('unsaved')
      else setSaveStatus('saved')
    }, 0)
    return () => clearTimeout(timer)
  }, [isDirty, saveStatus])

  const handleSave = async () => {
    if (!token) return
    setSaveStatus('saving')
    try {
      const res = await fetch(`${API_BASE_URL}/api/portfolios/${workingPortfolio.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ content: workingPortfolio.content, template: workingPortfolio.template })
      })

      if (!res.ok) throw new Error('Failed to save portfolio')

      const { portfolio } = await res.json()
      markSaved(portfolio)
      setSaveStatus('saved')
    } catch (error: unknown) {
      console.error(error)
      setSaveStatus('error')
    }
  }

  const handlePublish = async () => {
    if (!token) return
    setIsPublishing(true)
    
    try {
      if (isDirty) {
        await handleSave()
      }

      const res = await fetch(`${API_BASE_URL}/api/portfolios/${workingPortfolio.id}/publish`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isPublished: true })
      })

      if (!res.ok) throw new Error('Failed to publish portfolio')

      const { portfolio } = await res.json()
      markSaved(portfolio)
      setShareDialogOpen(true)
    } catch (error: unknown) {
      console.error(error)
      setSaveStatus('error')
    } finally {
      setIsPublishing(false)
    }
  }

  const publicUrl = typeof window !== 'undefined' ? `${window.location.origin}/p/${workingPortfolio.slug}` : ''

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publicUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy', err)
    }
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      
      <EditorToolbar 
        portfolio={workingPortfolio}
        savedPortfolio={savedPortfolio}
        saveStatus={saveStatus}
        isPublishing={isPublishing}
        canUndo={canUndo}
        canRedo={canRedo}
        previewDevice={previewDevice}
        onSave={handleSave}
        onPublish={handlePublish}
        onShare={() => setShareDialogOpen(true)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onDeviceChange={setPreviewDevice}
        openCopilot={openCopilot}
      />

      {/* Main Split View */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Desktop Split View */}
        <div className="hidden md:flex flex-1 w-full h-full">
          <EditorSidebar 
            portfolio={workingPortfolio} 
            updatePortfolio={(updater) => updatePortfolio(updater, true)} 
            openCopilot={openCopilot}
          />
          <div className="flex-1 overflow-hidden border-l border-[#E7EAF0] relative">
            <EditorPreviewFrame portfolio={workingPortfolio} device={previewDevice} />
          </div>
        </div>

        {/* Mobile Tabs View */}
        <div className="flex md:hidden flex-1 w-full h-full flex-col">
          <div className="flex-1 overflow-y-auto relative bg-[#F4F6F8]">
            {activeTab === 'edit' ? (
              <EditorSidebar 
                portfolio={workingPortfolio} 
                updatePortfolio={(updater) => updatePortfolio(updater, true)} 
                openCopilot={openCopilot}
              />
            ) : (
              <div className="w-full min-h-full pointer-events-none">
                <TemplateFactory portfolio={workingPortfolio} />
              </div>
            )}
          </div>

          <div className="flex border-t border-[#E7EAF0] bg-[#FFFFFF] p-2 shrink-0 shadow-[0_-4px_12px_rgba(16,24,40,0.02)] z-40">
            <button
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-1.5 rounded-md transition-colors ${activeTab === 'edit' ? 'text-[#4F46E5] bg-[#EEF2FF]' : 'text-[#667085]'}`}
              onClick={() => setActiveTab('edit')}
            >
              <Settings2 className="w-5 h-5" />
              <span className="text-[10px] font-medium">Editor</span>
            </button>
            <button
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-1.5 rounded-md transition-colors ${activeTab === 'preview' ? 'text-[#4F46E5] bg-[#EEF2FF]' : 'text-[#667085]'}`}
              onClick={() => setActiveTab('preview')}
            >
              <ExternalLink className="w-5 h-5" />
              <span className="text-[10px] font-medium">Preview</span>
            </button>
          </div>
        </div>
      </div>

      {/* Share Dialog */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent className="sm:max-w-md bg-[#FFFFFF] border-[#E7EAF0] shadow-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-[#172033]">
              <CheckCircle2 className="w-5 h-5 text-[#047857]" />
              Portfolio is Live
            </DialogTitle>
            <DialogDescription className="text-[#667085]">
              Your portfolio is now published to the web. Anyone with the link can view it.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center space-x-2 mt-4">
            <div className="grid flex-1 gap-2">
              <Input
                id="link"
                defaultValue={publicUrl}
                readOnly
                className="bg-[#F7F8FA] border-[#E7EAF0] text-[#172033] focus-visible:ring-1 focus-visible:ring-[#4F46E5]"
              />
            </div>
            <Button type="button" size="sm" className="px-3 bg-[#172033] hover:bg-[#111827] text-white" onClick={handleCopy}>
              <span className="sr-only">Copy</span>
              {copied ? <CheckCircle2 className="h-4 w-4 text-[#047857]" /> : <Copy className="h-4 w-4 text-white" />}
            </Button>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <Button type="button" variant="outline" className="text-[#344054] border-[#DDE1E8] bg-[#FFFFFF] hover:bg-[#F7F8FA]" onClick={() => setShareDialogOpen(false)}>
              Close
            </Button>
            <a 
              href={publicUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-md text-[13px] font-medium transition-colors bg-[#4F46E5] text-white shadow-sm hover:bg-[#4338CA] h-9 px-4 py-2"
            >
              View Live Site <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </div>
        </DialogContent>
      </Dialog>

      <CopilotSheet 
        portfolioId={workingPortfolio.id}
        token={token}
        open={copilotOpen}
        onOpenChange={setCopilotOpen}
        target={copilotTarget}
        currentContent={copilotContent}
        onApply={copilotOnApply}
      />
    </div>
  )
}
