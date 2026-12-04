import { z } from 'zod';
import { TEMPLATE_IDS, normalizeTemplateId } from '@/lib/template-ids';
import { FONT_IDS, HEX_COLOR_RE, RADIUS_IDS } from '@/lib/theme-custom';

// User customisation. Every field is optional so older portfolios still validate; colours are strict hex
// because they end up in inline styles.
export const ThemeCustomSchema = z.object({
  accentColor: z.string().regex(HEX_COLOR_RE, 'Accent colour must be a hex colour like #3b5bdb').optional(),
  headingFont: z.enum(FONT_IDS).optional(),
  bodyFont: z.enum(FONT_IDS).optional(),
  radius: z.enum(RADIUS_IDS).optional(),
  surface: z.string().regex(HEX_COLOR_RE, 'Background must be a hex colour like #f2f0eb').optional(),
}).strict();

export const PortfolioSectionId = z.enum([
  'hero',
  'about',
  'skills',
  'experience',
  'projects',
  'education',
  'certifications',
  'contact'
]);

export const PortfolioSpecificationSchema = z.object({
  candidateType: z.enum(['student', 'fresher', 'experienced', 'academic', 'hybrid']),
  // Legacy ids (modern-developer, professional, minimal) and unknown ids are mapped, so old rows still validate.
  template: z.preprocess(normalizeTemplateId, z.enum(TEMPLATE_IDS)),
  theme: z.object({
    mode: z.enum(['light', 'dark']),
    accent: z.enum(['purple', 'blue', 'emerald', 'orange', 'rose', 'neutral']),
    typography: z.object({
      scale: z.enum(['compact', 'standard', 'editorial']).default('standard').optional(),
      headings: z.enum(['balanced', 'editorial']).default('balanced').optional(),
      density: z.enum(['compact', 'comfortable']).default('comfortable').optional(),
    }).optional(),
    custom: ThemeCustomSchema.optional(),
  }),
  sections: z.array(z.object({
    id: PortfolioSectionId,
    enabled: z.boolean(),
    priority: z.number()
  })),
  featuredProjects: z.array(z.string()),
  layout: z.object({
    hero: z.enum(['centered', 'split', 'left-aligned']),
    skills: z.enum(['grouped', 'cloud', 'tags', 'cards']),
    projects: z.enum(['grid', 'featured', 'list']),
    education: z.enum(['timeline', 'cards', 'compact'])
  })
});

export type PortfolioSpecification = z.infer<typeof PortfolioSpecificationSchema>;
