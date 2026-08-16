import { useEffect, useRef } from 'react'
import { API_BASE_URL } from '@/config/api'

export type AnalyticsEventType = 'page_view' | 'project_click' | 'social_click' | 'contact_click'

// Helper to generate anonymous UUIDs client-side without external dependencies
function generateUUID() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

function getVisitorId() {
  if (typeof window === 'undefined') return ''
  let vid = localStorage.getItem('pf_vid')
  if (!vid) {
    vid = generateUUID()
    localStorage.setItem('pf_vid', vid)
  }
  return vid
}

function getSessionId() {
  if (typeof window === 'undefined') return ''
  let sid = sessionStorage.getItem('pf_sid')
  if (!sid) {
    sid = generateUUID()
    sessionStorage.setItem('pf_sid', sid)
  }
  return sid
}

export function trackAnalyticsEvent(portfolioId: string, eventType: AnalyticsEventType, metadata?: Record<string, unknown>) {
  if (!portfolioId) return

  const visitorId = getVisitorId()
  const sessionId = getSessionId()

  const payload = {
    portfolioId,
    eventType,
    visitorId,
    sessionId,
    path: window.location.pathname,
    referrer: document.referrer || '',
    deviceType: window.innerWidth < 768 ? 'mobile' : window.innerWidth < 1024 ? 'tablet' : 'desktop',
    metadata
  }

  // Fire-and-forget safely
  try {
    fetch(`${API_BASE_URL}/api/analytics/events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      // keepalive ensures the request finishes even if the user navigates away immediately (e.g. clicks a link)
      keepalive: true 
    }).catch(() => {
      // Ignore errors silently for analytics
    })
  } catch {
    // Ignore all errors
  }
}

export function useAnalytics(portfolioId: string) {
  const tracked = useRef(false)

  useEffect(() => {
    if (!portfolioId || tracked.current) return
    
    // Check if we are in an iframe or preview mode, optionally disable tracking
    if (window.self !== window.top) return // Don't track if embedded in an iframe (e.g., editor preview)
    
    // Only track page_view once per component mount
    tracked.current = true
    
    // Slight delay so it doesn't block LCP/rendering
    const timer = setTimeout(() => {
      trackAnalyticsEvent(portfolioId, 'page_view')
    }, 1000)

    return () => clearTimeout(timer)
  }, [portfolioId])

  return {
    trackEvent: (eventType: AnalyticsEventType, metadata?: Record<string, unknown>) => 
      trackAnalyticsEvent(portfolioId, eventType, metadata)
  }
}
