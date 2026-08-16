import PageHeader from '@/components/app/design/PageHeader'
import { Settings as SettingsIcon } from 'lucide-react'

export default function SettingsPage() {
  return (
    <div className="space-y-8 max-w-4xl">
      <PageHeader 
        title="Settings"
        subtitle="Manage your account preferences and settings."
      />
      
      <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-8">
        <aside className="space-y-1">
          <div className="px-3 py-2 text-[13px] font-medium text-[#4F46E5] bg-[#EEF2FF] rounded-md cursor-pointer">Profile</div>
          <div className="px-3 py-2 text-[13px] font-medium text-[#667085] hover:bg-[#F7F8FA] rounded-md cursor-pointer transition-colors">Account</div>
          <div className="px-3 py-2 text-[13px] font-medium text-[#667085] hover:bg-[#F7F8FA] rounded-md cursor-pointer transition-colors">Appearance</div>
          <div className="px-3 py-2 text-[13px] font-medium text-[#667085] hover:bg-[#F7F8FA] rounded-md cursor-pointer transition-colors">Notifications</div>
        </aside>

        <div className="space-y-6">
          <section className="bg-[#FFFFFF] border border-[#E7EAF0] rounded-xl shadow-[0_1px_3px_rgba(16,24,40,0.02)] p-6">
            <h3 className="text-lg font-semibold text-[#172033] mb-1">Profile Information</h3>
            <p className="text-[13px] text-[#667085] mb-6">Update your account's profile information and email address.</p>

            <div className="space-y-4 max-w-md">
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#172033]">Full Name</label>
                <input type="text" className="w-full px-3 py-2 border border-[#E7EAF0] rounded-md text-[13px] focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] bg-[#FFFFFF] text-[#172033]" defaultValue="User" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#172033]">Email Address</label>
                <input type="email" className="w-full px-3 py-2 border border-[#E7EAF0] rounded-md text-[13px] focus:outline-none focus:ring-1 focus:ring-[#4F46E5] focus:border-[#4F46E5] bg-[#F7F8FA] text-[#667085]" defaultValue="user@example.com" disabled />
                <p className="text-[12px] text-[#98A2B3]">Your email address is managed by your authentication provider.</p>
              </div>
              <button className="mt-2 px-4 py-2 bg-[#4F46E5] text-white rounded-md text-[13px] font-medium hover:bg-[#4338CA] transition-colors shadow-sm">
                Save Changes
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
