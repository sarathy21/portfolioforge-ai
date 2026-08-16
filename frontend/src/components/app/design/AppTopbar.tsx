'use client'

import { Search, Bell, Plus, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDashboard } from '@/components/DashboardProvider'

interface AppTopbarProps {
  title: string
  onMenuToggle: () => void
}

export default function AppTopbar({ title, onMenuToggle }: AppTopbarProps) {
  const { setCreateDialogOpen } = useDashboard()
  
  return (
    <header className="h-[56px] border-b border-[#E7EAF0] bg-[rgba(255,255,255,0.92)] backdrop-blur-md sticky top-0 z-20 flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-4">
        <button 
          className="md:hidden text-[#667085] hover:text-[#172033] transition-colors"
          onClick={onMenuToggle}
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-[15px] font-semibold text-[#172033] capitalize hidden md:block">
          {title}
        </h1>
      </div>
      
      <div className="flex items-center gap-3">
        {/* Visual Search input mimicking macOS spotlight / SaaS search */}
        <button className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 w-64 bg-[#F5F6F8] hover:bg-[#FFFFFF] text-[#667085] rounded-md text-[13px] transition-colors border border-transparent hover:border-[#DDE1E8]">
          <Search className="w-3.5 h-3.5" />
          <span className="flex-1 text-left">Search...</span>
          <kbd className="hidden sm:inline-flex h-5 items-center gap-1 rounded border border-[#DDE1E8] bg-white px-1.5 font-mono text-[10px] font-medium text-[#98A2B3]">
            <span className="text-xs">⌘</span>K
          </kbd>
        </button>
        
        <button className="relative p-1.5 text-[#98A2B3] hover:text-[#172033] transition-colors rounded-md hover:bg-[#F7F8FA]">
          <Bell className="w-4 h-4" />
        </button>
        <Button onClick={() => setCreateDialogOpen(true)} className="h-8 px-3 rounded-md shadow-sm ml-1">
          <Plus className="w-3.5 h-3.5 mr-1.5" /> New
        </Button>
      </div>
    </header>
  )
}
