'use client'

import React, { useEffect } from 'react'
import { PortfolioSpecification } from '@/types/portfolio'

export default function DesignSystemModern({ theme }: { theme: PortfolioSpecification['theme'] }) {
  useEffect(() => {
    const root = document.documentElement

    // Core light premium tokens (Phase 18.1 Reference Accurate)
    root.style.setProperty('--modern-bg', '#FFFFFF') 
    root.style.setProperty('--modern-surface', '#FFFFFF')
    root.style.setProperty('--modern-surface-soft', '#F8FAFC')
    root.style.setProperty('--modern-border', '#E5EAF0') 
    root.style.setProperty('--modern-text', '#111827') 
    root.style.setProperty('--modern-muted', '#7C8798') 
    root.style.setProperty('--modern-secondary', '#52627A')
    root.style.setProperty('--modern-accent-soft', '#EFF6FF')

    // Global Container tokens
    root.style.setProperty('--portfolio-max-width', '1440px')
    root.style.setProperty('--portfolio-gutter', 'clamp(24px, 5vw, 90px)')
    
    // Typography Customization Context
    const typoScale = theme.typography?.scale || 'standard'
    
    if (typoScale === 'compact') {
      root.style.setProperty('--type-display', 'clamp(2.25rem, 5cqi, 4.5rem)')
      root.style.setProperty('--type-section-display', 'clamp(1.5rem, 3cqi, 2.5rem)')
      root.style.setProperty('--type-section-title', 'clamp(1.125rem, 1.5cqi, 1.5rem)')
      root.style.setProperty('--type-subheading', 'clamp(1rem, 1.2cqi, 1.25rem)')
      root.style.setProperty('--type-body', 'clamp(0.875rem, 1cqi, 1rem)')
      root.style.setProperty('--type-caption', 'clamp(0.75rem, 0.8cqi, 0.8125rem)')
      root.style.setProperty('--type-label', 'clamp(0.625rem, 0.7cqi, 0.6875rem)')
    } else if (typoScale === 'editorial') {
      root.style.setProperty('--type-display', 'clamp(3rem, 7cqi, 6.5rem)')
      root.style.setProperty('--type-section-display', 'clamp(2rem, 5cqi, 3.5rem)')
      root.style.setProperty('--type-section-title', 'clamp(1.5rem, 3cqi, 2.5rem)')
      root.style.setProperty('--type-subheading', 'clamp(1.125rem, 2cqi, 1.75rem)')
      root.style.setProperty('--type-body', 'clamp(1rem, 1.5cqi, 1.25rem)')
      root.style.setProperty('--type-caption', 'clamp(0.8125rem, 1.2cqi, 0.9375rem)')
      root.style.setProperty('--type-label', 'clamp(0.75rem, 1cqi, 0.8125rem)')
    } else {
      // standard (Premium SaaS Default)
      root.style.setProperty('--type-display', 'clamp(2.5rem, 6cqi, 5.5rem)') // 40px to 88px
      root.style.setProperty('--type-section-display', 'clamp(1.75rem, 4cqi, 3rem)') // 28px to 48px
      root.style.setProperty('--type-section-title', 'clamp(1.25rem, 2cqi, 2rem)') // 20px to 32px
      root.style.setProperty('--type-subheading', 'clamp(1rem, 1.5cqi, 1.5rem)') // 16px to 24px
      root.style.setProperty('--type-body', 'clamp(0.9375rem, 1.2cqi, 1.125rem)') // 15px to 18px
      root.style.setProperty('--type-caption', 'clamp(0.75rem, 1cqi, 0.875rem)') // 12px to 14px
      root.style.setProperty('--type-label', 'clamp(0.6875rem, 0.8cqi, 0.75rem)') // 11px to 12px
    }

    // Body Density Context
    const density = theme.typography?.density || 'comfortable'
    root.style.setProperty('--spacing-body', density === 'compact' ? '1.5' : '1.8')

    // Heading Style Context
    const headings = theme.typography?.headings || 'balanced'
    root.style.setProperty('--tracking-heading', headings === 'editorial' ? '-0.04em' : '-0.02em')

    // Accent mapping (vibrant multi-stops for gradients based on theme.accent)
    const accentMap: Record<string, { from: string, via: string, to: string, hex: string }> = {
      blue: { from: '#3B82F6', via: '#8B5CF6', to: '#F59E0B', hex: '#2563EB' },
      purple: { from: '#8B5CF6', via: '#D946EF', to: '#F43F5E', hex: '#7C3AED' },
      emerald: { from: '#10B981', via: '#3B82F6', to: '#6366F1', hex: '#059669' },
      rose: { from: '#F43F5E', via: '#D946EF', to: '#8B5CF6', hex: '#E11D48' },
      orange: { from: '#F97316', via: '#F59E0B', to: '#10B981', hex: '#EA580C' },
      neutral: { from: '#64748B', via: '#94A3B8', to: '#CBD5E1', hex: '#475569' }
    }
    
    const colors = accentMap[theme.accent] || accentMap.blue
    root.style.setProperty('--modern-accent', colors.hex)
    root.style.setProperty('--modern-gradient-from', colors.from)
    root.style.setProperty('--modern-gradient-via', colors.via)
    root.style.setProperty('--modern-gradient-to', colors.to)

    // Structural tokens
    root.style.setProperty('--modern-radius', '1rem')
    root.style.setProperty('--modern-shadow', '0 10px 30px -10px rgba(0,0,0,0.05)')

  }, [theme.accent, theme.mode, theme.typography])

  return (
    <style jsx global>{`
      .modern-theme {
        background-color: var(--modern-bg);
        color: var(--modern-text);
        font-family: var(--font-geist-sans), sans-serif;
        /* Smooth scrolling inside the template container */
        scroll-behavior: smooth;
      }
      
      .modern-theme-serif {
        font-family: var(--font-playfair), Georgia, serif;
      }
      
      .modern-gradient-text {
        background: linear-gradient(to right, var(--modern-gradient-from), var(--modern-gradient-via), var(--modern-gradient-to));
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }
      
      .modern-theme h1, .modern-theme h2, .modern-theme h3, .modern-theme h4, .modern-theme h5, .modern-theme h6 {
        letter-spacing: var(--tracking-heading);
        line-height: 1.1;
      }
      .modern-theme p {
        line-height: var(--spacing-body);
      }
      
      .portfolio-container {
        width: 100%;
        max-width: var(--portfolio-max-width);
        margin-inline: auto;
        padding-inline: var(--portfolio-gutter);
      }
    `}</style>
  )
}
