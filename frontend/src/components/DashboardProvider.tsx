'use client'

import React, { createContext, useContext, useState } from 'react'
import { Portfolio } from '@/types/portfolio'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { API_BASE_URL } from '@/config/api'

interface DashboardContextType {
  portfolios: Portfolio[]
  resumes: any[]
  user: { name: string; email: string }
  handlePublish: (id: string, isPublished: boolean) => Promise<void>
  handleRegenerate: (id: string) => Promise<void>
  handleDeletePortfolio: (id: string) => Promise<void>
  handleDeleteResume: (id: string) => Promise<void>
  handleCreateFromResume: (resumeId: string) => Promise<void>
  isCreateDialogOpen: boolean
  setCreateDialogOpen: (open: boolean) => void
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined)

export function DashboardProvider({ 
  children, 
  initialPortfolios, 
  initialResumes, 
  user 
}: { 
  children: React.ReactNode
  initialPortfolios: Portfolio[]
  initialResumes: any[]
  user: { name: string; email: string }
}) {
  const router = useRouter()
  const [portfolios, setPortfolios] = useState<Portfolio[]>(initialPortfolios)
  const [resumes, setResumes] = useState<any[]>(initialResumes)
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false)

  const getAuthHeader = async () => {
    const supabase = createClient()
    const { data: { session } } = await supabase.auth.getSession()
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session?.access_token}`
    }
  }

  const handlePublish = async (id: string, isPublished: boolean) => {
    try {
      const headers = await getAuthHeader()
      const res = await fetch(`${API_BASE_URL}/api/portfolios/${id}/publish`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ isPublished })
      })
      
      if (!res.ok) {
        if (res.status === 401) throw new Error('Authentication expired. Please log in again.')
        if (res.status === 403) throw new Error('Permission denied. You cannot modify this portfolio.')
        if (res.status === 404) throw new Error('Portfolio not found. It may have been deleted.')
        throw new Error(`Server error (${res.status}). Failed to publish.`)
      }
      
      setPortfolios(prev => prev.map(p => p.id === id ? { ...p, is_published: isPublished } : p))
    } catch (error: any) {
      if (error.message.includes('Failed to fetch')) {
        throw new Error('Unable to connect to PortfolioForge API. Make sure the backend is running.')
      }
      throw error
    }
  }

  const handleRegenerate = async (id: string) => {
    const headers = await getAuthHeader()
    const res = await fetch(`${API_BASE_URL}/api/portfolios/${id}/regenerate`, {
      method: 'POST',
      headers
    })
    if (!res.ok) throw new Error('Regeneration failed')
    
    const data = await res.json()
    setPortfolios(prev => prev.map(p => p.id === id ? { ...p, ...data.portfolio } : p))
    router.refresh()
  }

  const handleDeletePortfolio = async (id: string) => {
    const headers = await getAuthHeader()
    const res = await fetch(`${API_BASE_URL}/api/portfolios/${id}`, {
      method: 'DELETE',
      headers
    })
    if (res.ok) {
      setPortfolios(prev => prev.filter(p => p.id !== id))
    }
  }

  const handleDeleteResume = async (id: string) => {
    const headers = await getAuthHeader()
    const res = await fetch(`${API_BASE_URL}/api/resumes/${id}`, {
      method: 'DELETE',
      headers
    })
    if (res.ok) {
      setResumes(prev => prev.filter(r => r.id !== id))
    }
  }

  const handleCreateFromResume = (resumeId: string) => {
    return new Promise<void>(async (resolve, reject) => {
      try {
        const headers = await getAuthHeader()
        const res = await fetch(`${API_BASE_URL}/api/portfolios/generate`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ resumeId })
        })
        if (!res.ok) throw new Error('Failed to create portfolio')
        const data = await res.json()
        router.push(`/dashboard/editor/${data.portfolio.id}`)
        resolve()
      } catch (e) {
        alert('Failed to generate portfolio from resume')
        reject(e)
      }
    })
  }

  return (
    <DashboardContext.Provider value={{
      portfolios, resumes, user,
      handlePublish, handleRegenerate, handleDeletePortfolio,
      handleDeleteResume, handleCreateFromResume,
      isCreateDialogOpen, setCreateDialogOpen
    }}>
      {children}
    </DashboardContext.Provider>
  )
}

export function useDashboard() {
  const context = useContext(DashboardContext)
  if (!context) throw new Error('useDashboard must be used within DashboardProvider')
  return context
}
