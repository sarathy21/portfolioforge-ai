'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { BarChart3, Users, MousePointerClick, ExternalLink, Loader2, ArrowUpRight } from 'lucide-react'
import { API_BASE_URL } from '@/config/api'

interface AnalyticsData {
  totalViews: number
  uniqueVisitors: number
  totalClicks: number
  timeseries: { date: string, views: number }[]
  topProjects: { project: string, clicks: number }[]
  trafficSources: { source: string, views: number, percentage: number }[]
}

interface PortfolioOption {
  id: string
  slug: string
  name: string
  is_published: boolean
}

export default function AnalyticsDashboard({ portfolios }: { portfolios: PortfolioOption[] }) {
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [selectedPortfolio, setSelectedPortfolio] = useState<string>(
    portfolios.length > 0 ? portfolios[0].id : ''
  )
  const [days, setDays] = useState<string>('30')

  useEffect(() => {
    async function fetchAnalytics() {
      if (!selectedPortfolio) return
      setLoading(true)
      setError(null)
      try {
        const supabase = createClient()
        const { data: sessionData } = await supabase.auth.getSession()
        if (!sessionData.session) throw new Error('No session')
        
        const token = sessionData.session.access_token
        const res = await fetch(`${API_BASE_URL}/api/analytics/${selectedPortfolio}?days=${days}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
        
        if (!res.ok) throw new Error('Failed to fetch analytics')
        
        const json = await res.json()
        setData(json)
      } catch (err: any) {
        if (err.message.includes('Failed to fetch analytics') || err.message.includes('Unauthorized')) {
          if (err.message.includes('403') || err.message.includes('Unauthorized')) {
            setError('Authentication error: You do not have permission to view this portfolio.')
          } else {
            setError('API/server error: Failed to fetch analytics data.')
          }
        } else {
          setError(err.message || 'API/server error: Failed to fetch analytics data.')
        }
      } finally {
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [selectedPortfolio, days])

  const hasPortfolios = portfolios.length > 0
  const hasPublishedPortfolios = portfolios.some(p => p.is_published)

  if (!hasPortfolios) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 border border-[#E7EAF0] rounded-xl bg-[#FFFFFF]">
        <div className="w-12 h-12 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-4">
          <BarChart3 className="w-6 h-6" />
        </div>
        <h3 className="text-[15px] font-semibold text-[#172033] mb-1">Your analytics will appear here</h3>
        <p className="text-[13px] text-[#667085] max-w-sm text-center">Create and publish a portfolio to start collecting insights on your traffic.</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      
      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <select 
            value={selectedPortfolio} 
            onChange={(e) => setSelectedPortfolio(e.target.value)}
            className="w-[220px] h-9 text-xs bg-white border border-slate-200 rounded-md px-3 outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <option value="" disabled>Select portfolio</option>
            {portfolios.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} {p.is_published ? '' : '(Draft)'}
              </option>
            ))}
          </select>

          {!portfolios.find(p => p.id === selectedPortfolio)?.is_published && (
            <span className="text-[10px] font-semibold tracking-wider text-amber-600 bg-amber-50 px-2 py-1 rounded">NOT PUBLISHED</span>
          )}
        </div>

        <select 
          value={days} 
          onChange={(e) => setDays(e.target.value)}
          className="w-[140px] h-9 text-xs bg-white border border-slate-200 rounded-md px-3 outline-none focus:ring-1 focus:ring-indigo-500"
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        </div>
      ) : error ? (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-lg text-sm text-rose-600">
          {error}
        </div>
      ) : !portfolios.find(p => p.id === selectedPortfolio)?.is_published ? (
        <div className="flex flex-col items-center justify-center py-24 px-4 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 text-center">
          <BarChart3 className="w-10 h-10 text-slate-300 mb-4" />
          <h3 className="text-sm font-semibold text-slate-900 mb-1">Unpublished Portfolio</h3>
          <p className="text-xs text-slate-500 max-w-sm mb-4">Publish your portfolio from the editor to start collecting analytics.</p>
        </div>
      ) : !data || data.totalViews === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 px-4 border border-[#E7EAF0] rounded-xl bg-[#FFFFFF] text-center">
          <div className="w-12 h-12 rounded-full bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center mb-4">
            <BarChart3 className="w-6 h-6" />
          </div>
          <h3 className="text-[15px] font-semibold text-[#172033] mb-1">No published traffic yet</h3>
          <p className="text-[13px] text-[#667085] max-w-sm mb-5">Share your public link to start collecting insights.</p>
          <a 
            href={`/p/${portfolios.find(p => p.id === selectedPortfolio)?.slug}`} 
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center text-[13px] font-semibold text-white bg-[#4F46E5] hover:bg-[#4338CA] shadow-sm px-4 py-2 rounded-lg transition-colors"
          >
            View portfolio <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Metrics Cards */}
          <div className="flex items-center gap-6 py-5 px-6 bg-[#FFFFFF] border border-[#E7EAF0] rounded-xl shadow-[0_1px_3px_rgba(16,24,40,0.02)]">
            <div className="flex flex-col flex-1">
              <span className="text-[11px] font-semibold text-[#667085] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5" /> Views
              </span>
              <span className="text-3xl font-bold text-[#172033] tracking-tight">{data.totalViews.toLocaleString()}</span>
            </div>
            
            <div className="w-px h-16 bg-[#E7EAF0]" />

            <div className="flex flex-col flex-1">
              <span className="text-[11px] font-semibold text-[#667085] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Unique Visitors
              </span>
              <span className="text-3xl font-bold text-[#172033] tracking-tight">{data.uniqueVisitors.toLocaleString()}</span>
            </div>

            <div className="w-px h-16 bg-[#E7EAF0]" />

            <div className="flex flex-col flex-1">
              <span className="text-[11px] font-semibold text-[#667085] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <MousePointerClick className="w-3.5 h-3.5" /> Engagement Clicks
              </span>
              <span className="text-3xl font-bold text-[#4F46E5] tracking-tight">{data.totalClicks.toLocaleString()}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Top Projects */}
            <div className="bg-[#FFFFFF] p-6 rounded-xl border border-[#E7EAF0] shadow-[0_1px_3px_rgba(16,24,40,0.02)]">
              <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider mb-4">Top Projects</h3>
              {data.topProjects.length > 0 ? (
                <div className="space-y-4">
                  {data.topProjects.map((tp, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-[#172033] truncate mr-4">{tp.project}</span>
                      <span className="text-xs font-semibold text-[#667085] bg-[#F7F8FA] px-2 py-0.5 rounded">{tp.clicks} clicks</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#98A2B3] italic">No project clicks yet.</p>
              )}
            </div>

            {/* Traffic Sources */}
            <div className="bg-[#FFFFFF] p-6 rounded-xl border border-[#E7EAF0] shadow-[0_1px_3px_rgba(16,24,40,0.02)]">
              <h3 className="text-xs font-bold text-[#172033] uppercase tracking-wider mb-4">Traffic Sources</h3>
              {data.trafficSources.length > 0 ? (
                <div className="space-y-4">
                  {data.trafficSources.map((ts, idx) => (
                    <div key={idx} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-[#172033] capitalize">{ts.source}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-[11px] font-semibold text-[#667085]">{ts.percentage}%</span>
                        <div className="w-16 h-1.5 bg-[#F1F3F6] rounded-full overflow-hidden">
                          <div className="h-full bg-[#4F46E5] rounded-full" style={{ width: `${ts.percentage}%` }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#98A2B3] italic">No traffic sources recorded yet.</p>
              )}
            </div>
          </div>

        </div>
      )}

    </div>
  )
}
