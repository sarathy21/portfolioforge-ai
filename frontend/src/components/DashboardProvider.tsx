'use client'

import { PREMIUM_REQUIRED_MESSAGE } from '@/lib/template-ids'
import React, { createContext, useContext, useState } from 'react'
import { Portfolio } from '@/types/portfolio'
import { useRouter } from 'next/navigation'
import { API_BASE_URL } from '@/config/api'
import type { TemplateId } from '@/lib/template-ids'

interface DashboardContextType {
  portfolios: Portfolio[]
  resumes: any[]
  user: { name: string; email: string }
  handlePublish: (id: string, isPublished: boolean) => Promise<void>
  handleRegenerate: (id: string) => Promise<void>
  handleDeletePortfolio: (id: string) => Promise<void>
  handleDeleteResume: (id: string) => Promise<void>
  handleCreateFromResume: (resumeId: string) => Promise<void>
  handleApplyTemplate: (portfolioId: string, templateId: TemplateId) => Promise<Portfolio>
  isCreateDialogOpen: boolean
  /** Template picked in the gallery; the create flow starts with it and does not replace it. */
  createInitialTemplate: TemplateId | undefined
  setCreateDialogOpen: (open: boolean, initialTemplate?: TemplateId) => void
  /** Premium templates this user has not paid for. */
  lockedTemplates: readonly string[]
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined)

export function DashboardProvider({ 
  children, 
  initialPortfolios, 
  initialResumes, 
  user,
  lockedTemplates = [] 
}: { 
  children: React.ReactNode
  initialPortfolios: Portfolio[]
  initialResumes: any[]
  user: { name: string; email: string }
  lockedTemplates?: readonly string[]
}) {
  const router = useRouter()
  const [portfolios, setPortfolios] = useState<Portfolio[]>(initialPortfolios)
  const [resumes, setResumes] = useState<any[]>(initialResumes)
  const [isCreateDialogOpen, setCreateDialogOpenState] = useState(false)
  const [createInitialTemplate, setCreateInitialTemplate] = useState<TemplateId | undefined>(undefined)

  const setCreateDialogOpen = (open: boolean, initialTemplate?: TemplateId) => {
    setCreateInitialTemplate(open ? initialTemplate : undefined)
    setCreateDialogOpenState(open)
  }

  const getAuthHeader = async () => {
    return {
      'Content-Type': 'application/json',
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
        if (res.status === 402) throw new Error(PREMIUM_REQUIRED_MESSAGE)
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

  // Changes only the template. Content, sections and theme (including theme.custom) are sent back unchanged;
  // the server validates the whole specification and checks the portfolio belongs to this user.
  const handleApplyTemplate = async (portfolioId: string, templateId: TemplateId) => {
    const current = portfolios.find((p) => p.id === portfolioId)
    if (!current?.content?.specification || !current.content.resumeAnalysis) {
      throw new Error('This portfolio has no content yet. Open it in the editor first.')
    }
    const res = await fetch(`${API_BASE_URL}/api/portfolios/${portfolioId}`, {
      method: 'PUT',
      headers: await getAuthHeader(),
      body: JSON.stringify({
        content: {
          ...current.content,
          specification: { ...current.content.specification, template: templateId },
        },
      }),
    })
    if (!res.ok) {
      if (res.status === 401) throw new Error('Your session expired. Please log in again.')
      if (res.status === 402) throw new Error(PREMIUM_REQUIRED_MESSAGE)
      if (res.status === 404) throw new Error('Portfolio not found. It may have been deleted.')
      if (res.status === 400) throw new Error('This portfolio has data the server could not accept. Open it in the editor and save it first.')
      throw new Error(`Server error (${res.status}). The template was not changed.`)
    }
    const data = await res.json()
    const updated: Portfolio = { ...current, ...data.portfolio }
    setPortfolios((prev) => prev.map((p) => (p.id === portfolioId ? updated : p)))
    return updated
  }

  return (
    <DashboardContext.Provider value={{
      portfolios, resumes, user, lockedTemplates,
      handlePublish, handleRegenerate, handleDeletePortfolio,
      handleDeleteResume, handleCreateFromResume, handleApplyTemplate,
      isCreateDialogOpen, createInitialTemplate, setCreateDialogOpen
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
