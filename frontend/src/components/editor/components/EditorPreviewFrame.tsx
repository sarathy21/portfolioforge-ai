'use client'

import React, { useRef, useState, useEffect } from 'react'
import { Portfolio } from '@/types/portfolio'
import TemplateFactory from '../../portfolio/TemplateFactory'

interface EditorPreviewFrameProps {
  portfolio: Portfolio
  device: 'desktop' | 'tablet' | 'mobile'
}

export default function EditorPreviewFrame({ portfolio, device }: EditorPreviewFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  // Layout Width defined by requirement
  const getDeviceWidth = () => {
    switch (device) {
      case 'desktop': return 1440 // we simulate up to 1440 max
      case 'tablet': return 768
      case 'mobile': return 390
    }
  }

  // Calculate visual scale
  useEffect(() => {
    if (!containerRef.current) return

    const observer = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect
      const targetWidth = getDeviceWidth()
      
      // Add some padding to the scale calculation so it's not edge-to-edge
      const padding = device === 'desktop' ? 0 : 64
      const availableWidth = width - padding

      if (availableWidth < targetWidth) {
        setScale(availableWidth / targetWidth)
      } else {
        setScale(1)
      }
    })

    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [device])

  const layoutWidth = device === 'desktop' ? '100%' : `${getDeviceWidth()}px`
  const maxWidth = device === 'desktop' ? '1440px' : 'none'
  const minHeight = device === 'mobile' ? '844px' : device === 'tablet' ? '1024px' : '100%'

  return (
    <div 
      ref={containerRef}
      className="w-full h-full bg-[#F3F4F6] overflow-y-auto overflow-x-hidden flex justify-center items-start"
    >
      <div 
        className={`origin-top transition-all duration-300 ease-out flex flex-col ${
          device !== 'desktop' 
            ? 'my-8 bg-[#FFFFFF] rounded-[18px] overflow-hidden shadow-[0_4px_24px_rgba(16,24,40,0.06)] border border-[#E4E7EC]' 
            : 'w-full h-full bg-[#FFFFFF]'
        }`}
        style={{ 
          width: layoutWidth, 
          maxWidth: maxWidth,
          minHeight: minHeight,
          transform: `scale(${scale})`,
          marginBottom: `${Math.max(0, (1 - scale) * -100)}%` // Hack to prevent huge empty space below scaled element
        }}
      >
        {/* Fake Browser Chrome for Tablet/Mobile */}
        {device !== 'desktop' && (
          <div className="h-12 bg-[#F6F7F9] border-b border-[#E4E7EC] flex items-center px-4 gap-2 shrink-0 select-none pointer-events-none">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-[#DDE1E8]" />
              <div className="w-3 h-3 rounded-full bg-[#DDE1E8]" />
              <div className="w-3 h-3 rounded-full bg-[#DDE1E8]" />
            </div>
            <div className="mx-auto h-6 bg-[#FFFFFF] rounded-md w-1/2 flex items-center justify-center text-[11px] text-[#98A2B3] font-medium tracking-wide shadow-sm">
              {portfolio.slug}.portfolioforge.com
            </div>
          </div>
        )}

        {/* The Live Portfolio - pointer-events-none disables interactions inside preview so we don't accidentally click links */}
        <div className="flex-1 w-full pointer-events-none">
          <TemplateFactory portfolio={portfolio} preview />
        </div>
      </div>
    </div>
  )
}
