// Portfolio Specification Types
import type { TemplateId } from '@/lib/template-ids';
import type { ThemeCustom } from '@/lib/theme-custom';

export type CandidateType = 'student' | 'fresher' | 'experienced' | 'academic' | 'hybrid';
export type TemplateType = TemplateId;
export type ThemeMode = 'light' | 'dark';
export type ThemeAccent = 'purple' | 'blue' | 'emerald' | 'orange' | 'rose' | 'neutral';
export type SectionId = 'hero' | 'about' | 'skills' | 'experience' | 'projects' | 'education' | 'certifications' | 'contact';
export type HeroLayout = 'centered' | 'split' | 'left-aligned';
export type SkillsLayout = 'grouped' | 'cloud' | 'tags' | 'cards';
export type ProjectsLayout = 'grid' | 'featured' | 'list';
export type EducationLayout = 'timeline' | 'cards' | 'compact';

export interface PortfolioSpecification {
  candidateType: CandidateType;
  template: TemplateType;
  theme: {
    mode: ThemeMode;
    accent: ThemeAccent;
    typography?: {
      scale?: 'compact' | 'standard' | 'editorial';
      headings?: 'balanced' | 'editorial';
      density?: 'compact' | 'comfortable';
    };
    custom?: ThemeCustom;
  };
  sections: {
    id: SectionId;
    enabled: boolean;
    priority: number;
  }[];
  featuredProjects: string[];
  layout: {
    hero: HeroLayout;
    skills: SkillsLayout;
    projects: ProjectsLayout;
    education: EducationLayout;
  };
}

// Resume Analysis Types
export interface PersonalInfo {
  name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  linkedin: string | null;
  github: string | null;
  website: string | null;
  /** Uploaded images (https URLs). Absent on portfolios saved before image upload existed. */
  heroImage?: string | null;
  heroImageAlt?: string | null;
  aboutImage?: string | null;
  aboutImageAlt?: string | null;
}

export interface ProfessionalInfo {
  headline: string | null;
  summary: string | null;
}

export interface Skill {
  name: string;
  category: string | null;
  proficiency: string | null;
}

export interface Experience {
  company: string;
  role: string;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
  achievements: string[];
}

export interface Education {
  institution: string;
  degree: string | null;
  field: string | null;
  startDate: string | null;
  endDate: string | null;
}

export interface Project {
  name: string;
  description: string | null;
  technologies: string[];
  url: string | null;
  github: string | null;
  image?: string | null;
  imageAlt?: string | null;
}

export interface Certification {
  name: string;
  issuer: string | null;
  date: string | null;
  credentialUrl: string | null;
}

export interface ResumeAnalysis {
  personal: PersonalInfo;
  professional: ProfessionalInfo;
  skills: Skill[];
  experience: Experience[];
  education: Education[];
  projects: Project[];
  certifications: Certification[];
}

// Full Portfolio Content Object
export interface PortfolioContent {
  specification: PortfolioSpecification;
  resumeAnalysis: ResumeAnalysis;
}

export interface Portfolio {
  id: string;
  user_id: string;
  resume_id?: string;
  title?: string;
  slug: string;
  template: TemplateType;
  content: PortfolioContent;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}
