import { z } from 'zod';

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
  template: z.enum(['modern-developer', 'professional', 'minimal']),
  theme: z.object({
    mode: z.enum(['light', 'dark']),
    accent: z.enum(['purple', 'blue', 'emerald', 'orange', 'rose', 'neutral']),
    typography: z.object({
      scale: z.enum(['compact', 'standard', 'editorial']).default('standard').optional(),
      headings: z.enum(['balanced', 'editorial']).default('balanced').optional(),
      density: z.enum(['compact', 'comfortable']).default('comfortable').optional(),
    }).optional()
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
