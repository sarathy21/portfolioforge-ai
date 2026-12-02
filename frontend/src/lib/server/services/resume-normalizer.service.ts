import { ResumeAnalysis } from './nemotron.service';

/**
 * Helper to clean markdown URLs/Emails
 * [text](url) -> url
 * [text](mailto:email) -> email
 */
function cleanMarkdownLink(str: string | null): string | null {
  if (!str) return null;
  // If it's a markdown link [text](url)
  const mdMatch = str.match(/\[.*?\]\((.*?)\)/);
  let cleaned = mdMatch ? mdMatch[1] : str;

  // Remove mailto:
  cleaned = cleaned.replace(/^mailto:/i, '');

  return cleanString(cleaned);
}

/**
 * Trims string, collapses multiple spaces, converts empty strings to null.
 */
function cleanString(str: string | null): string | null {
  if (!str) return null;
  const cleaned = str.trim().replace(/\s{2,}/g, ' ');
  return cleaned === '' ? null : cleaned;
}

/**
 * Normalizes common skill casings
 */
function normalizeSkillName(name: string): string {
  const cleaned = cleanString(name) || '';
  const lower = cleaned.toLowerCase();

  if (lower === 'html') return 'HTML';
  if (lower === 'css') return 'CSS';
  if (lower === 'react' || lower === 'react js' || lower === 'react.js') return 'React.js';
  if (lower === 'next js' || lower === 'next.js') return 'Next.js';
  if (lower === 'tailwind css' || lower === 'tailwindcss') return 'Tailwind CSS';
  if (lower === 'mysql') return 'MySQL';
  if (lower === 'aws - iam' || lower === 'aws iam') return 'AWS IAM';
  
  // Basic fallback
  return cleaned;
}

/**
 * Normalizes common categories
 */
function normalizeCategory(category: string | null): string | null {
  const cleaned = cleanString(category);
  if (!cleaned) return null;
  
  const lower = cleaned.toLowerCase();
  
  if (lower === 'frontend' || lower === 'front-end' || lower === 'front end') return 'Frontend';
  if (lower === 'backend' || lower === 'back-end' || lower === 'back end') return 'Backend';
  if (lower === 'database' || lower === 'databases') return 'Database';
  if (lower === 'cloud' || lower === 'cloud computing') return 'Cloud';
  if (lower === 'devops' || lower === 'devops / ci-cd') return 'DevOps';

  return cleaned;
}

export function normalizeResumeAnalysis(analysis: ResumeAnalysis): ResumeAnalysis {
  // Deep clone to ensure immutability
  const normalized: ResumeAnalysis = JSON.parse(JSON.stringify(analysis));

  // 1. Personal
  if (normalized.personal) {
    normalized.personal.name = cleanString(normalized.personal.name);
    normalized.personal.email = cleanMarkdownLink(normalized.personal.email);
    normalized.personal.phone = cleanString(normalized.personal.phone);
    normalized.personal.location = cleanString(normalized.personal.location);
    normalized.personal.linkedin = cleanMarkdownLink(normalized.personal.linkedin);
    normalized.personal.github = cleanMarkdownLink(normalized.personal.github);
    normalized.personal.website = cleanMarkdownLink(normalized.personal.website);
  }

  // 2. Professional
  if (normalized.professional) {
    normalized.professional.headline = cleanString(normalized.professional.headline);
    normalized.professional.summary = cleanString(normalized.professional.summary);
  }

  // 3. Skills
  if (normalized.skills && Array.isArray(normalized.skills)) {
    const seenSkills = new Set<string>();
    const uniqueSkills: typeof normalized.skills = [];

    for (const skill of normalized.skills) {
      const normalizedName = normalizeSkillName(skill.name);
      if (!normalizedName) continue;

      const key = normalizedName.toLowerCase();
      if (!seenSkills.has(key)) {
        seenSkills.add(key);
        uniqueSkills.push({
          name: normalizedName,
          category: normalizeCategory(skill.category),
          proficiency: cleanString(skill.proficiency),
        });
      }
    }
    normalized.skills = uniqueSkills;
  }

  // 4. Experience
  if (normalized.experience && Array.isArray(normalized.experience)) {
    normalized.experience = normalized.experience.map(exp => ({
      ...exp,
      company: cleanString(exp.company) || exp.company,
      role: cleanString(exp.role) || exp.role,
      location: cleanString(exp.location),
      startDate: cleanString(exp.startDate),
      endDate: cleanString(exp.endDate),
      description: cleanString(exp.description),
      achievements: Array.isArray(exp.achievements) 
        ? exp.achievements.map(a => cleanString(a)).filter((a): a is string => a !== null)
        : [],
    }));
  }

  // 5. Education
  if (normalized.education && Array.isArray(normalized.education)) {
    normalized.education = normalized.education.map(edu => ({
      ...edu,
      institution: cleanString(edu.institution) || edu.institution,
      degree: cleanString(edu.degree),
      field: cleanString(edu.field),
      startDate: cleanString(edu.startDate),
      endDate: cleanString(edu.endDate),
    }));
  }

  // 6. Projects
  if (normalized.projects && Array.isArray(normalized.projects)) {
    normalized.projects = normalized.projects.map(proj => ({
      ...proj,
      name: cleanString(proj.name) || proj.name,
      description: cleanString(proj.description),
      technologies: Array.isArray(proj.technologies)
        ? proj.technologies
            .map(normalizeSkillName)
            .filter((t): t is string => t !== '')
        : [],
      url: cleanMarkdownLink(proj.url),
      github: cleanMarkdownLink(proj.github),
    }));
  }

  // 7. Certifications
  if (normalized.certifications && Array.isArray(normalized.certifications)) {
    normalized.certifications = normalized.certifications.map(cert => ({
      ...cert,
      name: cleanString(cert.name) || cert.name,
      issuer: cleanString(cert.issuer),
      date: cleanString(cert.date),
      credentialUrl: cleanMarkdownLink(cert.credentialUrl),
    }));
  }

  return normalized;
}
