'use client'

import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Portfolio } from '@/types/portfolio'
import { 
  Save, CheckCircle2, Loader2, UploadCloud, 
  Share2, Undo2, Redo2, Monitor, Tablet, Smartphone, ChevronLeft
} from 'lucide-react'
import CopilotTrigger from '../copilot/CopilotTrigger'
import { CopilotTarget } from '@/types/copilot'

interface EditorToolbarProps {
  portfolio: Portfolio
  savedPortfolio: Portfolio
  saveStatus: 'saved' | 'unsaved' | 'saving' | 'error'
  isPublishing: boolean
  canUndo: boolean
  canRedo: boolean
  previewDevice: 'desktop' | 'tablet' | 'mobile'
  onSave: () => void
  onPublish: () => void
  onShare: () => void
  onUndo: () => void
  onRedo: () => void
  onDeviceChange: (device: 'desktop' | 'tablet' | 'mobile') => void
  openCopilot?: (target: CopilotTarget, content: string, onApply: (suggested: string) => void) => void
}

export default function EditorToolbar({
  portfolio, savedPortfolio, saveStatus, isPublishing,
  canUndo, canRedo, previewDevice,
  onSave, onPublish, onShare, onUndo, onRedo, onDeviceChange, openCopilot
}: EditorToolbarProps) {
  return (
    <header className="h-[56px] border-b border-[#E7EAF0] bg-[#FFFFFF] grid grid-cols-[1fr_auto_1fr] items-center px-4 shrink-0 z-30 relative select-none">
      
      {/* Left Navigation */}
      <div className="flex items-center gap-4 justify-start">
        <Link href="/dashboard" className="flex items-center text-[#667085] hover:text-[#172033] transition-colors">
          <ChevronLeft className="w-5 h-5 mr-1" />
          <span className="text-[13px] font-medium hidden sm:block tracking-tight">Dashboard</span>
        </Link>
        <div className="h-4 w-px bg-[#E7EAF0] hidden sm:block" />
        <div className="text-[13px] text-[#172033] font-semibold tracking-tight hidden md:flex items-center gap-2">
          {portfolio.slug}
          {savedPortfolio.is_published ? (
            <Badge variant="default" className="h-[18px] px-1.5 text-[9px] uppercase font-bold tracking-wider bg-[#ECFDF5] text-[#047857] hover:bg-[#D1FAE5] rounded-sm shadow-none">Live</Badge>
          ) : (
            <Badge variant="secondary" className="h-[18px] px-1.5 text-[9px] uppercase font-bold tracking-wider rounded-sm text-[#667085] bg-[#F7F8FA] hover:bg-[#F1F3F6] shadow-none">Draft</Badge>
          )}
        </div>
      </div>

      {/* Center Device Toggles (Desktop only) */}
      <div className="hidden lg:flex items-center justify-center bg-[#F5F6F8] p-0.5 rounded-lg border border-[#E7EAF0]">
        <button
          onClick={() => onDeviceChange('desktop')}
          className={`p-1.5 rounded-md transition-colors ${previewDevice === 'desktop' ? 'bg-[#FFFFFF] shadow-sm text-[#172033]' : 'text-[#667085] hover:text-[#172033]'}`}
          title="Desktop view"
        >
          <Monitor className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDeviceChange('tablet')}
          className={`p-1.5 rounded-md transition-colors ${previewDevice === 'tablet' ? 'bg-[#FFFFFF] shadow-sm text-[#172033]' : 'text-[#667085] hover:text-[#172033]'}`}
          title="Tablet view"
        >
          <Tablet className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDeviceChange('mobile')}
          className={`p-1.5 rounded-md transition-colors ${previewDevice === 'mobile' ? 'bg-[#FFFFFF] shadow-sm text-[#172033]' : 'text-[#667085] hover:text-[#172033]'}`}
          title="Mobile view"
        >
          <Smartphone className="w-4 h-4" />
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center justify-end gap-2">
        
        {/* Undo/Redo */}
        <div className="hidden md:flex items-center mr-2 border-r border-[#E7EAF0] pr-4 gap-0.5">
          <button 
            onClick={onUndo} 
            disabled={!canUndo}
            className="p-1.5 rounded-md text-[#667085] hover:bg-[#F7F8FA] disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            title="Undo (Cmd+Z)"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button 
            onClick={onRedo} 
            disabled={!canRedo}
            className="p-1.5 rounded-md text-[#667085] hover:bg-[#F7F8FA] disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            title="Redo (Cmd+Shift+Z)"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        {/* Save Status & Action */}
        <div className="flex items-center">
          {/* Fixed width so the buttons beside it do not move when the text changes. */}
          <div role="status" aria-live="polite" className="text-[12px] font-medium hidden sm:flex items-center mr-3 w-[128px] justify-end whitespace-nowrap">
            {saveStatus === 'unsaved' && <span className="text-[#B45309]">Unsaved changes</span>}
            {saveStatus === 'saving' && <span className="text-[#667085] flex items-center"><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin motion-reduce:animate-none" aria-hidden="true" /> Saving…</span>}
            {saveStatus === 'saved' && <span className="text-[#98A2B3] flex items-center"><CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Saved</span>}
            {saveStatus === 'error' && <span className="text-[#B91C1C]">Save failed</span>}
          </div>

          <Button 
            variant="outline" 
            size="sm" 
            onClick={onSave} 
            disabled={saveStatus === 'saving' || saveStatus === 'saved'}
            className="h-8 text-[12px] px-3 hidden sm:flex mr-2"
          >
            <Save className="w-3.5 h-3.5 mr-1.5" /> Save
          </Button>

          {openCopilot && (
            <CopilotTrigger 
              label="Copilot"
              className="mr-3 h-8 hidden sm:flex px-3"
              onClick={() => openCopilot('portfolio', JSON.stringify(portfolio.content), () => {})}
            />
          )}
        </div>

        {/* Publish/Share Flow */}
        {savedPortfolio.is_published ? (
          <div className="flex items-center gap-2">
            <Button 
              variant="default" 
              size="sm"
              onClick={onShare}
              className="h-8 text-[12px] px-3"
            >
              <Share2 className="w-3.5 h-3.5 mr-1.5 hidden sm:block" /> Share
            </Button>
          </div>
        ) : (
          <Button 
            variant="default" 
            size="sm"
            onClick={onPublish}
            disabled={isPublishing || saveStatus === 'saving'}
            className="h-8 text-[12px] px-3"
          >
            {isPublishing ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <UploadCloud className="w-3.5 h-3.5 mr-1.5 hidden sm:block" />}
            Publish
          </Button>
        )}
      </div>
    </header>
  )
}
