import type { Portfolio, PortfolioSpecification, ResumeAnalysis, SectionId } from '@/types/portfolio'
import type { TemplateId } from './template-ids'

// SAMPLE DATA: a fictional person used for template thumbnails, template previews and tests.
// No real person, email address or account. example.com addresses never deliver.

export const DEMO_SECTION_IDS: SectionId[] = ['hero', 'about', 'skills', 'experience', 'projects', 'education', 'certifications', 'contact']

export const DEMO_RESUME: ResumeAnalysis = {
  personal: {
    name: 'Priya Sharma',
    email: 'priya@example.com',
    phone: '+91 98765 43210',
    location: 'Chennai, India',
    linkedin: 'linkedin.com/in/priyasharma',
    github: 'https://github.com/priyasharma',
    website: 'https://priya-sharma-portfolio-with-a-very-long-domain-name.example.com/work/selected',
  },
  professional: {
    headline: 'Full-stack engineer',
    summary: 'Engineer who builds reliable web products with TypeScript and PostgreSQL.',
  },
  skills: [
    { name: 'TypeScript', category: 'Languages', proficiency: 'Expert' },
    { name: 'Python', category: 'Languages', proficiency: 'Advanced' },
    { name: 'React', category: 'Frontend', proficiency: 'Advanced' },
    { name: 'PostgreSQL', category: 'Data', proficiency: 'Intermediate' },
  ],
  experience: [
    {
      company: 'Acme Technologies',
      role: 'Software Engineer',
      location: 'Bengaluru',
      startDate: 'Jun 2023',
      endDate: 'Present',
      description: 'Owns the billing platform.',
      achievements: ['Cut API latency by 30%', 'Led the migration to PostgreSQL'],
    },
  ],
  education: [{ institution: 'Anna University', degree: 'B.Tech', field: 'Computer Science', startDate: '2019', endDate: '2023' }],
  projects: [
    { name: 'Ledger', description: 'Double-entry bookkeeping API.', technologies: ['Go', 'PostgreSQL'], url: null, github: 'https://github.com/priyasharma/ledger' },
    { name: 'PortfolioForge', description: 'Resume to portfolio builder.', technologies: ['Next.js'], url: 'https://example.com', github: null },
  ],
  certifications: [
    { name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', date: '2024', credentialUrl: 'https://aws.example.com/cred/1' },
  ],
}

/** A complete Portfolio for `templateId` built from sample data (or `analysis`). Never saved anywhere. */
export function makeDemoPortfolio(
  templateId: TemplateId | string,
  mode: 'light' | 'dark' = 'light',
  analysis: ResumeAnalysis = DEMO_RESUME
): Portfolio {
  const specification = {
    candidateType: analysis.experience.length ? 'experienced' : 'fresher',
    template: templateId,
    theme: { mode, accent: 'purple' },
    sections: DEMO_SECTION_IDS.map((id, i) => ({ id, enabled: true, priority: i + 1 })),
    featuredProjects: analysis.projects.slice(0, 1).map((p) => p.name),
    layout: { hero: 'split', skills: 'grouped', projects: 'featured', education: 'timeline' },
  } as unknown as PortfolioSpecification
  return {
    id: '00000000-0000-0000-0000-000000000000',
    user_id: 'demo',
    slug: 'demo',
    template: templateId as Portfolio['template'],
    content: { specification, resumeAnalysis: analysis },
    is_published: false,
  }
}
