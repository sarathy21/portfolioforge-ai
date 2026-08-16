'use client'

import { useState } from 'react'
import { signup } from '@/app/actions'
import Link from 'next/link'
import { Loader2 } from 'lucide-react'

export default function SignupPage() {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setError(null)
    
    const result = await signup(formData)
    
    if (result?.error) {
      setError(result.error)
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] font-sans selection:bg-indigo-100">
      <div className="w-full max-w-[400px] p-6 py-12">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-10 h-10 rounded-lg bg-slate-950 flex items-center justify-center text-white font-black text-xl tracking-tighter mb-5 shadow-sm">
            P
          </div>
          <h2 className="text-[22px] font-semibold text-slate-900 tracking-tight">
            Create an account
          </h2>
          <p className="text-[14px] text-slate-500 mt-2 font-medium">
            Already have an account?{' '}
            <Link href="/login" className="text-indigo-600 hover:text-indigo-700 transition-colors">
              Log in
            </Link>
          </p>
        </div>

        <form className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-4" action={handleSubmit}>
          {error && (
            <div className="p-3 bg-red-50 border border-red-100 rounded-md">
              <p className="text-[13px] font-medium text-red-600">{error}</p>
            </div>
          )}
          
          <div className="space-y-1.5">
            <label htmlFor="fullName" className="text-[13px] font-medium text-slate-700">Full Name</label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-[14px] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 placeholder:text-slate-400 transition-shadow"
              placeholder="Jane Doe"
            />
          </div>
          
          <div className="space-y-1.5">
            <label htmlFor="email-address" className="text-[13px] font-medium text-slate-700">Email Address</label>
            <input
              id="email-address"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-[14px] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 placeholder:text-slate-400 transition-shadow"
              placeholder="you@example.com"
            />
          </div>
          
          <div className="space-y-1.5">
            <label htmlFor="password" className="text-[13px] font-medium text-slate-700">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-[14px] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 placeholder:text-slate-400 transition-shadow"
              placeholder="••••••••"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirmPassword" className="text-[13px] font-medium text-slate-700">Confirm Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              className="w-full px-3 py-2 border border-slate-300 rounded-md text-[14px] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 placeholder:text-slate-400 transition-shadow"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 mt-2 bg-slate-950 text-white rounded-md text-[14px] font-medium hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 disabled:opacity-50 transition-all flex items-center justify-center shadow-sm"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign up'}
          </button>
        </form>
      </div>
    </div>
  )
}
