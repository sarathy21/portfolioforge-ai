import React from 'react';
import { ThemeMode, ThemeAccent } from '@/types/portfolio';

interface DesignSystemProps {
  mode: ThemeMode;
  accent: ThemeAccent;
}

export default function DesignSystem({ mode, accent }: DesignSystemProps) {
  // Define base palettes
  const getLightTokens = () => `
    --minimal-bg: #FDFDFD;
    --minimal-surface: #F5F5F5;
    --minimal-surface-hover: #EBEBEB;
    --minimal-border: #E5E5E5;
    --minimal-text: #111111;
    --minimal-muted: #737373;
    --minimal-ring: rgba(17, 17, 17, 0.1);
  `;

  const getDarkTokens = () => `
    --minimal-bg: #0A0A0A;
    --minimal-surface: #141414;
    --minimal-surface-hover: #1F1F1F;
    --minimal-border: #262626;
    --minimal-text: #EDEDED;
    --minimal-muted: #A3A3A3;
    --minimal-ring: rgba(237, 237, 237, 0.1);
  `;

  const getAccentTokens = (mode: ThemeMode, accent: ThemeAccent) => {
    // In minimal design, accents should be very subdued.
    // We use HSL or Hex for pure CSS vars.
    const isDark = mode === 'dark';
    
    switch (accent) {
      case 'purple':
        return isDark ? `--minimal-accent: #A855F7; --minimal-accent-soft: rgba(168, 85, 247, 0.1);` : `--minimal-accent: #9333EA; --minimal-accent-soft: rgba(147, 51, 234, 0.1);`;
      case 'blue':
        return isDark ? `--minimal-accent: #3B82F6; --minimal-accent-soft: rgba(59, 130, 246, 0.1);` : `--minimal-accent: #2563EB; --minimal-accent-soft: rgba(37, 99, 235, 0.1);`;
      case 'emerald':
        return isDark ? `--minimal-accent: #10B981; --minimal-accent-soft: rgba(16, 185, 129, 0.1);` : `--minimal-accent: #059669; --minimal-accent-soft: rgba(5, 150, 105, 0.1);`;
      case 'orange':
        return isDark ? `--minimal-accent: #F97316; --minimal-accent-soft: rgba(249, 115, 22, 0.1);` : `--minimal-accent: #EA580C; --minimal-accent-soft: rgba(234, 88, 12, 0.1);`;
      case 'rose':
        return isDark ? `--minimal-accent: #F43F5E; --minimal-accent-soft: rgba(244, 63, 94, 0.1);` : `--minimal-accent: #E11D48; --minimal-accent-soft: rgba(225, 29, 72, 0.1);`;
      case 'neutral':
      default:
        return isDark ? `--minimal-accent: #FAFAFA; --minimal-accent-soft: rgba(250, 250, 250, 0.1);` : `--minimal-accent: #171717; --minimal-accent-soft: rgba(23, 23, 23, 0.1);`;
    }
  };

  const css = `
    .minimal-theme {
      ${mode === 'dark' ? getDarkTokens() : getLightTokens()}
      ${getAccentTokens(mode, accent)}
      
      --minimal-radius: 0px; /* Extremely minimal, sharp edges */
      --minimal-transition: 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      
      background-color: var(--minimal-bg);
      color: var(--minimal-text);
      transition: background-color var(--minimal-transition), color var(--minimal-transition);
    }
  `;

  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
