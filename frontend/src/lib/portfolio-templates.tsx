import React from 'react'

export interface PortfolioTemplateDefinition {
  id: string
  name: string
  description: string
  category: string
  wireframe: React.ReactNode
}

export const PORTFOLIO_TEMPLATES: PortfolioTemplateDefinition[] = [
  {
    id: 'modern-developer',
    name: 'Modern Developer',
    description: 'An editorial, high-contrast layout perfect for creative engineers.',
    category: 'Creative',
    wireframe: (
      <div className="w-full h-full flex flex-col bg-gray-50 overflow-hidden relative">
        <div className="h-6 w-full bg-white border-b border-gray-200 flex items-center px-2">
          <div className="h-1.5 w-8 bg-gray-200 rounded-full" />
        </div>
        <div className="flex-1 flex p-2 gap-2">
          <div className="w-1/3 h-full flex flex-col justify-end pb-4 space-y-1">
            <div className="w-full h-8 bg-gray-900 rounded-md" />
            <div className="w-2/3 h-2 bg-gray-300 rounded-full" />
          </div>
          <div className="w-2/3 h-full flex flex-col gap-2">
            <div className="w-full h-1/2 bg-white rounded-md shadow-sm border border-gray-100" />
            <div className="w-full h-1/2 bg-gray-900 rounded-md shadow-sm flex items-end p-2">
              <div className="w-1/2 h-2 bg-gray-700 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'A clean, traditional single-column layout for corporate environments.',
    category: 'Corporate',
    wireframe: (
      <div className="w-full h-full flex flex-col bg-gray-100 overflow-hidden items-center p-2">
        <div className="w-4/5 h-full bg-white rounded-md shadow-sm flex flex-col items-center pt-4 px-2 space-y-2">
          <div className="w-10 h-10 rounded-full bg-gray-200" />
          <div className="w-2/3 h-2 bg-gray-800 rounded-full" />
          <div className="w-1/2 h-1.5 bg-gray-300 rounded-full" />
          
          <div className="w-full h-px bg-gray-100 my-1" />
          
          <div className="w-full h-6 bg-gray-50 rounded-sm border border-gray-100" />
          <div className="w-full h-6 bg-gray-50 rounded-sm border border-gray-100" />
        </div>
      </div>
    )
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Strict, brutalist typography focusing entirely on content.',
    category: 'Minimal',
    wireframe: (
      <div className="w-full h-full flex flex-col bg-white overflow-hidden p-3 border-l-4 border-gray-900">
        <div className="w-3/4 h-3 bg-black rounded-sm mb-2" />
        <div className="w-1/2 h-1.5 bg-gray-400 rounded-sm mb-4" />
        
        <div className="space-y-1">
          <div className="w-full h-1 bg-gray-200 rounded-sm" />
          <div className="w-full h-1 bg-gray-200 rounded-sm" />
          <div className="w-5/6 h-1 bg-gray-200 rounded-sm" />
        </div>
        
        <div className="mt-4 space-y-2">
          <div className="w-1/3 h-2 bg-black rounded-sm" />
          <div className="w-full h-8 border border-gray-200 rounded-sm" />
        </div>
      </div>
    )
  }
]
