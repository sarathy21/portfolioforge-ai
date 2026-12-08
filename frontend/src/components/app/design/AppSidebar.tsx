'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LayoutGrid, LayoutTemplate, Briefcase, FileText, Settings, HelpCircle, BarChart2, LogOut, Mail } from 'lucide-react'
import { authClient } from '@/lib/auth-client'

interface AppSidebarProps {
  user: {
    name: string
    email: string
  }
  isOpen: boolean
  onClose: () => void
  currentPath: string
}

export default function AppSidebar({ user, isOpen, onClose, currentPath }: AppSidebarProps) {
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await authClient.signOut()
      router.push('/login')
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [isOpen, onClose])

  const navItems = [
    { id: '/dashboard', label: 'Overview', icon: <LayoutGrid className="w-[15px] h-[15px]" />, exact: true },
    { id: '/dashboard/portfolios', label: 'Portfolios', icon: <Briefcase className="w-[15px] h-[15px]" />, exact: false },
    { id: '/dashboard/templates', label: 'Templates', icon: <LayoutTemplate className="w-[15px] h-[15px]" />, exact: false },
    { id: '/dashboard/resumes', label: 'Resumes', icon: <FileText className="w-[15px] h-[15px]" />, exact: false },
    { id: '/dashboard/analytics', label: 'Analytics', icon: <BarChart2 className="w-[15px] h-[15px]" />, exact: false },
    { id: '/dashboard/messages', label: 'Messages', icon: <Mail className="w-[15px] h-[15px]" />, exact: false },
  ]

  const systemItems = [
    { id: '/dashboard/settings', label: 'Settings', icon: <Settings className="w-[15px] h-[15px]" />, exact: false },
  ]

  const isMatched = (id: string, exact: boolean) => {
    if (exact) return currentPath === id
    return currentPath.startsWith(id) && (currentPath === id || currentPath.charAt(id.length) === '/')
  }

  const sidebarContent = (
    <div className="p-4 flex flex-col h-full bg-[#FFFFFF]">
      {/* Logo */}
      <Link href="/dashboard" onClick={onClose} className="flex items-center gap-2 mb-6 px-2 hover:opacity-80 transition-opacity">
        <div className="w-6 h-6 rounded bg-[#172033] flex items-center justify-center text-white font-black text-xs tracking-tighter">
          P
        </div>
        <span className="font-semibold text-[#172033] tracking-tight text-sm">PortfolioForge</span>
      </Link>
      
      <nav className="flex flex-col gap-0.5">
        <div className="px-2 mb-2 text-[11px] font-semibold text-[#98A2B3] tracking-wider">WORKSPACE</div>
        {navItems.map((item) => {
          const active = isMatched(item.id, item.exact)
          return (
            <Link
              key={item.id}
              href={item.id}
              onClick={onClose}
              className={`flex items-center gap-2.5 px-2 py-1.5 rounded-md text-[13px] font-medium transition-colors h-[32px] ${
                active
                  ? 'bg-[#EEF2FF] text-[#4F46E5]' 
                  : 'text-[#667085] hover:text-[#172033] hover:bg-[#F7F8FA]'
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          )
        })}

        <div className="px-2 mt-6 mb-2 text-[11px] font-semibold text-[#98A2B3] tracking-wider">SYSTEM</div>
        {systemItems.map((item) => {
          const active = isMatched(item.id, item.exact)
          return (
            <Link
              key={item.id}
              href={item.id}
              onClick={onClose}
              className={`flex items-center gap-2.5 px-2 py-1.5 rounded-md text-[13px] font-medium transition-colors h-[32px] ${
                active
                  ? 'bg-[#EEF2FF] text-[#4F46E5]' 
                  : 'text-[#667085] hover:text-[#172033] hover:bg-[#F7F8FA]'
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          )
        })}
      </nav>
      
      <div className="mt-auto pt-4 space-y-1 border-t border-[#E7EAF0]">
        <button className="flex items-center gap-2.5 px-2 py-1.5 w-full rounded-md text-[13px] font-medium text-[#667085] hover:text-[#172033] hover:bg-[#F7F8FA] transition-colors h-[32px]">
          <HelpCircle className="w-[15px] h-[15px]" /> Help & Support
        </button>
        
        {/* User Profile & Sign Out Footer */}
        <div className="flex items-center justify-between px-2 py-2 w-full rounded-md mt-2">
          <Link href="/dashboard/settings" onClick={onClose} className="flex items-center gap-2 overflow-hidden flex-1 hover:opacity-80 transition-opacity">
            <div className="w-6 h-6 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center font-bold text-[10px] shrink-0">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col overflow-hidden leading-tight">
              <span className="text-[13px] font-medium text-[#172033] truncate">{user.name}</span>
              <span className="text-[11px] text-[#667085] truncate">{user.email}</span>
            </div>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            title="Sign out"
            aria-label="Sign out"
            className="p-1.5 rounded-md text-[#98A2B3] hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
          >
            <LogOut className="w-[14px] h-[14px]" />
          </button>
        </div>
        <p className="px-2 pt-1 text-[11px] text-[#667085]">
          Created by{' '}
          <a
            href="https://www.sarathy.me"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#4338CA] hover:underline rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
          >
            Sarathy<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-[220px] bg-[#FFFFFF] border-r border-[#E7EAF0] fixed inset-y-0 z-10 shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-[#0F172A]/15 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
          <aside className="relative w-[280px] h-full shadow-2xl border-r border-[#E7EAF0]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  )
}
