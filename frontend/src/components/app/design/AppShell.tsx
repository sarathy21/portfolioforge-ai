'use client'

import React, { useState } from 'react'
import AppSidebar from './AppSidebar'
import AppTopbar from './AppTopbar'
import { motion, AnimatePresence } from 'motion/react'
import { usePathname } from 'next/navigation'

interface AppShellProps {
  children: React.ReactNode
  user: {
    name: string
    email: string
  }
}

export default function AppShell({ children, user }: AppShellProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  const getPageTitle = (path: string) => {
    const segments = path.split('/').filter(Boolean)
    return segments.length > 1 ? segments[1].charAt(0).toUpperCase() + segments[1].slice(1) : 'Overview'
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#FBFCFE] text-[#172033] font-sans">
      <AppSidebar 
        user={user} 
        isOpen={isMobileMenuOpen} 
        onClose={() => setIsMobileMenuOpen(false)} 
        currentPath={pathname}
      />
      
      <main className="flex-1 md:ml-[220px] flex flex-col min-h-screen w-full relative">
        <AppTopbar 
          title={getPageTitle(pathname)} 
          onMenuToggle={() => setIsMobileMenuOpen(true)} 
        />
        
        <div className="p-6 md:p-8 max-w-[1280px] w-full mx-auto flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.15 }}
              className="h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}
