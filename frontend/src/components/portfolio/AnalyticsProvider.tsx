'use client'

import React, { createContext, useContext, useEffect } from 'react'
import { trackAnalyticsEvent, AnalyticsEventType } from '@/hooks/useAnalytics'

interface AnalyticsContextType {
  track: (eventType: AnalyticsEventType, metadata?: Record<string, unknown>) => void
}

const AnalyticsContext = createContext<AnalyticsContextType>({
  track: () => {}
})

export const usePortfolioAnalytics = () => useContext(AnalyticsContext)

export function AnalyticsProvider({ 
  portfolioId, 
  children,
  isPreview = false
}: { 
  portfolioId: string
  children: React.ReactNode
  isPreview?: boolean
}) {
  
  useEffect(() => {
    // Only track if not in preview (e.g., visual editor preview frame)
    if (isPreview || !portfolioId) return
    
    // Check if we are in an iframe (typically editor preview)
    if (typeof window !== 'undefined' && window.self !== window.top) return
    
    const timer = setTimeout(() => {
      trackAnalyticsEvent(portfolioId, 'page_view')
    }, 1000)

    return () => clearTimeout(timer)
  }, [portfolioId, isPreview])

  const track = (eventType: AnalyticsEventType, metadata?: Record<string, unknown>) => {
    if (isPreview || typeof window === 'undefined' || window.self !== window.top) return
    trackAnalyticsEvent(portfolioId, eventType, metadata)
  }

  return (
    <AnalyticsContext.Provider value={{ track }}>
      {children}
    </AnalyticsContext.Provider>
  )
}
