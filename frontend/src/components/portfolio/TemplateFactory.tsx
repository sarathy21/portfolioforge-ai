import { Portfolio } from '@/types/portfolio'
import ModernDeveloperTemplate from './templates/ModernDeveloperTemplate'
import ProfessionalTemplate from './templates/ProfessionalTemplate'
import MinimalTemplate from './templates/MinimalTemplate'
import { AnalyticsProvider } from './AnalyticsProvider'

const templates = {
  'modern-developer': ModernDeveloperTemplate,
  'professional': ProfessionalTemplate,
  'minimal': MinimalTemplate,
}

export default function TemplateFactory({ portfolio }: { portfolio: Portfolio }) {
  const templateId = portfolio.template || 'modern-developer'
  const TemplateComponent = templates[templateId as keyof typeof templates] || ModernDeveloperTemplate

  const theme = portfolio.content.specification.theme
  
  const getThemeStyles = () => {
    const isDark = theme.mode === 'dark'
    
    // Core design system variables
    const bg = isDark ? '#09090b' : '#ffffff'
    const surface = isDark ? '#18181b' : '#f8fafc'
    const surfaceHover = isDark ? '#27272a' : '#f1f5f9'
    const text = isDark ? '#f8fafc' : '#0f172a'
    const muted = isDark ? '#a1a1aa' : '#64748b'
    const border = isDark ? '#27272a' : '#e2e8f0'
    
    // Accents
    const accents: Record<string, { main: string, soft: string, ring: string }> = {
      purple: {
        main: isDark ? '#a855f7' : '#9333ea',
        soft: isDark ? 'rgba(168, 85, 247, 0.1)' : 'rgba(147, 51, 234, 0.1)',
        ring: isDark ? 'rgba(168, 85, 247, 0.3)' : 'rgba(147, 51, 234, 0.3)',
      },
      blue: {
        main: isDark ? '#3b82f6' : '#2563eb',
        soft: isDark ? 'rgba(59, 130, 246, 0.1)' : 'rgba(37, 99, 235, 0.1)',
        ring: isDark ? 'rgba(59, 130, 246, 0.3)' : 'rgba(37, 99, 235, 0.3)',
      },
      emerald: {
        main: isDark ? '#10b981' : '#059669',
        soft: isDark ? 'rgba(16, 185, 129, 0.1)' : 'rgba(5, 150, 105, 0.1)',
        ring: isDark ? 'rgba(16, 185, 129, 0.3)' : 'rgba(5, 150, 105, 0.3)',
      },
      orange: {
        main: isDark ? '#f97316' : '#ea580c',
        soft: isDark ? 'rgba(249, 115, 22, 0.1)' : 'rgba(234, 88, 12, 0.1)',
        ring: isDark ? 'rgba(249, 115, 22, 0.3)' : 'rgba(234, 88, 12, 0.3)',
      },
      rose: {
        main: isDark ? '#f43f5e' : '#e11d48',
        soft: isDark ? 'rgba(244, 63, 94, 0.1)' : 'rgba(225, 29, 72, 0.1)',
        ring: isDark ? 'rgba(244, 63, 94, 0.3)' : 'rgba(225, 29, 72, 0.3)',
      },
      neutral: {
        main: isDark ? '#d4d4d8' : '#475569',
        soft: isDark ? 'rgba(212, 212, 216, 0.1)' : 'rgba(71, 85, 105, 0.1)',
        ring: isDark ? 'rgba(212, 212, 216, 0.3)' : 'rgba(71, 85, 105, 0.3)',
      },
    }
    
    const accentData = accents[theme.accent] || accents.purple

    return {
      '--portfolio-bg': bg,
      '--portfolio-surface': surface,
      '--portfolio-surface-hover': surfaceHover,
      '--portfolio-text': text,
      '--portfolio-muted': muted,
      '--portfolio-accent': accentData.main,
      '--portfolio-accent-soft': accentData.soft,
      '--portfolio-border': border,
      '--portfolio-ring': accentData.ring,
      backgroundColor: 'var(--portfolio-bg)',
      color: 'var(--portfolio-text)',
      minHeight: '100vh',
      transition: 'background-color 0.3s ease, color 0.3s ease',
    } as React.CSSProperties
  }

  return (
    <AnalyticsProvider portfolioId={portfolio.id}>
      <div style={getThemeStyles()} className={`font-sans antialiased ${theme.mode}`}>
        <TemplateComponent portfolio={portfolio} />
      </div>
    </AnalyticsProvider>
  )
}
