import React from 'react';
import { ThemeMode, ThemeAccent } from '@/types/portfolio';

interface DesignSystemProfessionalProps {
  mode: ThemeMode;
  accent: ThemeAccent;
}

export default function DesignSystemProfessional({ mode, accent }: DesignSystemProfessionalProps) {
  // Professional Developer is Corporate, structured, slightly softened text to look sophisticated.
  const getLightTokens = () => `
    --prof-bg: #FFFFFF;
    --prof-surface: #F8FAFC; /* Light slate */
    --prof-surface-hover: #F1F5F9;
    --prof-border: #E2E8F0;
    --prof-text: #0F172A;
    --prof-text-soft: #334155;
    --prof-muted: #64748B;
  `;

  const getDarkTokens = () => `
    --prof-bg: #0B0F19; /* Deep navy/slate */
    --prof-surface: #111827;
    --prof-surface-hover: #1F2937;
    --prof-border: #374151;
    --prof-text: #F9FAFB;
    --prof-text-soft: #E5E7EB;
    --prof-muted: #9CA3AF;
  `;

  const getAccentTokens = (mode: ThemeMode, accent: ThemeAccent) => {
    // Elegant, corporate-safe accents.
    const isDark = mode === 'dark';
    
    switch (accent) {
      case 'purple':
        return isDark ? `--prof-accent: #818CF8;` : `--prof-accent: #6366F1;`; // Indigo
      case 'blue':
        return isDark ? `--prof-accent: #60A5FA;` : `--prof-accent: #2563EB;`; // Royal Blue
      case 'emerald':
        return isDark ? `--prof-accent: #34D399;` : `--prof-accent: #059669;`; // Emerald
      case 'orange':
        return isDark ? `--prof-accent: #FBBF24;` : `--prof-accent: #D97706;`; // Amber/Gold
      case 'rose':
        return isDark ? `--prof-accent: #F87171;` : `--prof-accent: #DC2626;`; // Crimson
      case 'neutral':
      default:
        return isDark ? `--prof-accent: #F3F4F6;` : `--prof-accent: #1F2937;`; // Slate
    }
  };

  const css = `
    .professional-theme {
      ${mode === 'dark' ? getDarkTokens() : getLightTokens()}
      ${getAccentTokens(mode, accent)}
      
      --prof-radius: 4px; /* Subtle radius */
      --prof-transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      
      background-color: var(--prof-bg);
      color: var(--prof-text);
      font-family: var(--font-sans), system-ui, sans-serif;
    }
    
    .professional-theme ::selection {
      background-color: var(--prof-text-soft);
      color: var(--prof-bg);
    }
  `;

  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
