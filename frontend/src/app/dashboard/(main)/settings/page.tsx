'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import PageHeader from '@/components/app/design/PageHeader'
import { API_BASE_URL } from '@/config/api'

export default function SettingsPage() {
  const router = useRouter()
  const [fullName, setFullName] = useState('PortfolioForge User')
  const [email, setEmail] = useState('open@portfolioforge.local')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/profile`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.profile) {
          setFullName(data.profile.full_name || 'PortfolioForge User')
          setEmail(data.profile.email || 'open@portfolioforge.local')
        }
      })
      .catch(() => {})
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const res = await fetch(`${API_BASE_URL}/api/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: fullName, email }),
      })
      if (!res.ok) throw new Error('Failed to save profile')
      setMessage('Changes saved.')
      router.refresh()
    } catch {
      setMessage('Failed to save changes. Make sure the backend is running.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <PageHeader
        title="Settings"
        subtitle="Manage your open workspace preferences and profile."
      />

      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8">
        <aside className="space-y-1">
          <div className="px-3 py-2 text-[13px] font-medium text-[#4F46E5] bg-[#EEF2FF] rounded-md">Profile</div>
        </aside>

        <div className="space-y-6">
          <form onSubmit={handleSave} className="bg-[#FFFFFF] border border-[#E7EAF0] rounded-xl shadow-[0_1px_3px_rgba(16,24,40,0.02)] p-6">
            <h3 className="text-lg font-semibold text-[#172033] mb-1">Profile Information</h3>
            <p className="text-[13px] text-[#667085] mb-6">Update your workspace display name and contact email.</p>

            <div className="space-y-4 max-w-md">
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#172033]">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E7EAF0] rounded-md text-[13px] focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] bg-[#FFFFFF] text-[#172033]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#172033]">Email Address</label>
                <input
                  type="email"
                  value={email}
                  disabled
                  className="w-full px-3 py-2 border border-[#E7EAF0] rounded-md text-[13px] bg-[#F7F8FA] text-[#667085]"
                />
                <p className="text-[11px] text-[#98A2B3]">Your email address is managed by your authentication provider.</p>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-[#4F46E5] text-white rounded-md text-[13px] font-medium hover:bg-[#4338CA] transition-colors shadow-sm disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                {message && <span className="text-[12px] text-[#667085]">{message}</span>}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
