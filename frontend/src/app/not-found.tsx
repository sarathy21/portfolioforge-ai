import Link from 'next/link'
import { ArrowLeft, Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50/50 font-sans px-6">
      <div className="max-w-md w-full text-center space-y-8">
        
        {/* Decorative Icon */}
        <div className="mx-auto w-24 h-24 bg-white border border-gray-200 rounded-3xl shadow-sm flex items-center justify-center relative">
          <div className="absolute inset-0 bg-indigo-50 rounded-3xl opacity-50" />
          <Compass className="w-10 h-10 text-indigo-600 relative z-10" />
        </div>

        {/* Content */}
        <div className="space-y-3">
          <h1 className="text-5xl font-black tracking-tighter text-gray-900">404</h1>
          <h2 className="text-xl font-bold text-gray-900">Portfolio not found</h2>
          <p className="text-gray-500 leading-relaxed text-sm md:text-base">
            This portfolio may have been removed, unpublished, or the URL may be incorrect.
          </p>
        </div>

        {/* Action */}
        <div className="pt-4">
          <Link 
            href="/dashboard" 
            className="inline-flex items-center justify-center h-12 px-8 rounded-full bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 hover:-translate-y-0.5 transition-all shadow-sm hover:shadow-md group"
          >
            <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            Back to PortfolioForge
          </Link>
        </div>
        
      </div>
    </div>
  )
}
