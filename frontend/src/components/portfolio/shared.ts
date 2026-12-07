import type { Portfolio, ResumeAnalysis, SectionId } from '@/types/portfolio'
import type { AnalyticsEventType } from '@/hooks/useAnalytics'
import { IMAGE_PATH_RE } from '@/lib/image-upload'

/** Treats empty strings and the literal words "null"/"undefined" (seen in AI output) as missing. */
export function text(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null
  const v = value.trim()
  return v === '' || /^(null|undefined|n\/a)$/i.test(v) ? null : v
}

/** Only http(s) links are rendered, so a bad value can never become a javascript: URL. */
export function safeUrl(value: string | null | undefined): string | null {
  const v = text(value)
  if (!v) return null
  const withProtocol = /^https?:\/\//i.test(v) ? v : /^[\w-]+(\.[\w-]+)+(\/|$)/.test(v) ? `https://${v}` : null
  if (!withProtocol) return null
  try {
    const url = new URL(withProtocol)
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

export interface PortfolioImage {
  src: string
  alt: string
}

/** An uploaded image, only when it is a path this app serves. `fallbackAlt` is used when the owner wrote no alt text. */
export function safeImage(url: string | null | undefined, alt: string | null | undefined, fallbackAlt: string): PortfolioImage | null {
  const src = text(url)
  return src && IMAGE_PATH_RE.test(src) ? { src, alt: text(alt) ?? fallbackAlt } : null
}

/** Display form of a URL: no protocol, no trailing slash. */
export function prettyUrl(href: string): string {
  return href.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')
}

export function initials(name: string | null): string {
  const parts = (name ?? '').split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

export function dateRange(start: string | null, end: string | null): string | null {
  const s = text(start)
  const e = text(end)
  if (s && e) return `${s} – ${e}`
  return s ?? e
}

export function joinText(parts: Array<string | null | undefined>, separator = ', '): string | null {
  const kept = parts.map((p) => text(p)).filter((p): p is string => p !== null)
  return kept.length ? kept.join(separator) : null
}

export interface ContactLink {
  key: 'email' | 'phone' | 'linkedin' | 'github' | 'website'
  label: string
  href: string
  display: string
  event: AnalyticsEventType
}

export interface PreparedProject {
  name: string
  description: string | null
  technologies: string[]
  url: string | null
  github: string | null
  featured: boolean
  image: PortfolioImage | null
}

export interface PreparedPortfolio {
  name: string | null
  headline: string | null
  summary: string | null
  location: string | null
  /** Uploaded photos; null when the owner has not uploaded one. */
  heroImage: PortfolioImage | null
  aboutImage: PortfolioImage | null
  contacts: ContactLink[]
  skills: ResumeAnalysis['skills']
  skillGroups: Array<{ category: string | null; names: string[] }>
  experience: ResumeAnalysis['experience']
  education: ResumeAnalysis['education']
  projects: PreparedProject[]
  certifications: Array<ResumeAnalysis['certifications'][number] & { credentialUrl: string | null }>
  /** Sections to render after the hero, in priority order, only when enabled and holding data. */
  sections: SectionId[]
  layout: Portfolio['content']['specification']['layout']
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function buildContacts(personal: ResumeAnalysis['personal']): ContactLink[] {
  const links: ContactLink[] = []
  const email = text(personal.email)
  if (email && EMAIL_RE.test(email)) {
    links.push({ key: 'email', label: 'Email', href: `mailto:${email}`, display: email, event: 'contact_click' })
  }
  const phone = text(personal.phone)
  const phoneDigits = phone?.replace(/[^\d+]/g, '') ?? ''
  if (phone && phoneDigits.replace(/\D/g, '').length >= 7) {
    links.push({ key: 'phone', label: 'Phone', href: `tel:${phoneDigits}`, display: phone, event: 'contact_click' })
  }
  for (const [key, label] of [['linkedin', 'LinkedIn'], ['github', 'GitHub'], ['website', 'Website']] as const) {
    const href = safeUrl(personal[key])
    if (href) links.push({ key, label, href, display: prettyUrl(href), event: 'social_click' })
  }
  return links
}

/** Normalizes the stored resume data and works out which sections have something to show. */
export function preparePortfolio(portfolio: Portfolio, leadSections: SectionId[] = []): PreparedPortfolio {
  const { specification, resumeAnalysis: r } = portfolio.content
  const featured = new Set(specification.featuredProjects ?? [])

  const skills = (r.skills ?? [])
    .map((s) => ({ ...s, name: text(s.name) ?? '', category: text(s.category), proficiency: text(s.proficiency) }))
    .filter((s) => s.name)
  const skillGroups: PreparedPortfolio['skillGroups'] = []
  for (const s of skills) {
    const group = skillGroups.find((g) => g.category === s.category)
    if (group) group.names.push(s.name)
    else skillGroups.push({ category: s.category, names: [s.name] })
  }

  const projects: PreparedProject[] = (r.projects ?? [])
    .filter((p) => text(p.name))
    .map((p) => ({
      name: text(p.name)!,
      description: text(p.description),
      technologies: (p.technologies ?? []).map((t) => text(t)).filter((t): t is string => t !== null),
      url: safeUrl(p.url),
      github: safeUrl(p.github),
      featured: featured.has(p.name),
      image: safeImage(p.image, p.imageAlt, `Cover image for ${text(p.name)}`),
    }))
    // Featured projects first, otherwise keep the resume order.
    .sort((a, b) => Number(b.featured) - Number(a.featured))

  const experience = (r.experience ?? [])
    .filter((e) => text(e.role) || text(e.company))
    .map((e) => ({
      ...e,
      role: text(e.role) ?? '',
      company: text(e.company) ?? '',
      location: text(e.location),
      description: text(e.description),
      achievements: (e.achievements ?? []).map((a) => text(a)).filter((a): a is string => a !== null),
    }))
  const education = (r.education ?? [])
    .filter((e) => text(e.institution) || text(e.degree))
    .map((e) => ({ ...e, institution: text(e.institution) ?? '', degree: text(e.degree), field: text(e.field) }))
  const certifications = (r.certifications ?? [])
    .filter((c) => text(c.name))
    .map((c) => ({ ...c, name: text(c.name)!, issuer: text(c.issuer), date: text(c.date), credentialUrl: safeUrl(c.credentialUrl) }))

  const name = text(r.personal?.name)
  const summary = text(r.professional?.summary)
  const contacts = buildContacts(r.personal ?? ({} as ResumeAnalysis['personal']))

  const hasData: Record<SectionId, boolean> = {
    hero: true,
    about: !!summary,
    skills: skills.length > 0,
    experience: experience.length > 0,
    projects: projects.length > 0,
    education: education.length > 0,
    certifications: certifications.length > 0,
    contact: contacts.length > 0,
  }
  const ordered = [...(specification.sections ?? [])]
    .filter((s) => s.enabled && s.id !== 'hero' && hasData[s.id])
    .sort((a, b) => a.priority - b.priority)
    .map((s) => s.id)
  // A template may pull some sections to the top (e.g. Studio leads with projects).
  const sections = [...leadSections.filter((id) => ordered.includes(id)), ...ordered.filter((id) => !leadSections.includes(id))]

  return {
    name,
    headline: text(r.professional?.headline),
    summary,
    location: text(r.personal?.location),
    heroImage: safeImage(r.personal?.heroImage, r.personal?.heroImageAlt, name ? `Photo of ${name}` : 'Profile photo'),
    aboutImage: safeImage(r.personal?.aboutImage, r.personal?.aboutImageAlt, name ? `Photo of ${name}` : 'Profile photo'),
    contacts,
    skills,
    skillGroups,
    experience,
    education,
    projects,
    certifications,
    sections,
    layout: specification.layout,
  }
}

// Original placeholder art in public/demo, shown until the owner uploads their own images.
export const PLACEHOLDER_AVATARS = ['/demo/avatar-1.svg', '/demo/avatar-2.svg'] as const
export const placeholderCover = (index: number) => `/demo/cover-${(index % 6) + 1}.svg`

/** For a <noscript><style> block: shows what the components in motion.tsx would otherwise animate in. */
export const NO_SCRIPT_CSS = '[data-reveal]{opacity:1!important;transform:none!important}[data-bar]{width:var(--bar)!important}'

export const SECTION_LABELS: Record<SectionId, string> = {
  hero: 'Home',
  about: 'About',
  skills: 'Skills',
  experience: 'Experience',
  projects: 'Projects',
  education: 'Education',
  certifications: 'Certifications',
  contact: 'Contact',
}

const HEADING_WORDS = /\b(skills?|certifications?|workshops?|achievements?|education|experience|projects?|summary|objective|interests?|hobbies|qualifications?|strengths?|profile|details|activities|awards?|hosting)\b/i
const NEVER_A_SKILL = /declaration|signature|references?|\b(19|20)\d{2}\b/i

/** False for resume debris that extraction sometimes files under skills: section headings, sentences, dates. */
export function isRealSkill(name: string): boolean {
  if (name.length > 40 || NEVER_A_SKILL.test(name)) return false
  // An ALL-CAPS entry is a heading when it reads like one ("SOFT SKILLS", "A & B"); "AWS" and "NVIDIA NIM" stay.
  const allCaps = /[A-Z]/.test(name) && !/[a-z]/.test(name)
  return !(allCaps && (HEADING_WORDS.test(name) || name.includes(' & ')))
}

/** Drops non-skills, then splits the rest: up to `limit` to show (rated ones first), the remainder for "show all". */
export function pickSkills<T extends { name: string; proficiency: string | null }>(skills: T[], limit = 12): { top: T[]; rest: T[] } {
  const real = skills.filter((s) => isRealSkill(s.name))
  const ordered = [...real.filter((s) => s.proficiency), ...real.filter((s) => !s.proficiency)]
  return { top: ordered.slice(0, limit), rest: ordered.slice(limit) }
}

/** Initials and a stable hue for a technology badge ("JavaScript" → JS, "React" → Re). No brand logos. */
export function techBadge(name: string): { label: string; hue: number } {
  const word = name.match(/[A-Za-z0-9+#]+/)?.[0] ?? '?'
  const capitals = word.match(/[A-Z]/g) ?? []
  const label = capitals.length >= 2 && /[a-z]/.test(word) ? capitals.slice(0, 2).join('') : word.slice(0, 2)
  let hash = 0
  for (const ch of name.toLowerCase()) hash = (hash * 31 + ch.charCodeAt(0)) % 360
  return { label, hue: hash }
}

// Dark dashboard / code-editor covers for dark templates.
export const placeholderDarkCover = (index: number) => `/demo/cover-dark-${(index % 2) + 1}.svg`

// ---- Text cleanup for resume-derived strings. Pure and server-safe. ----

const ACRONYMS = new Set(
  'AI ML AWS API UI UX SQL CSS HTML LLM MCA BCA MBA JS TS SEO NLP IT HR PHP REST JSON XML HTTP GCP IOT ERP CRM PDF DB OS QA CI CD USA UK EC2 S3 VPC IAM SDK CLI CMS SaaS'.toUpperCase().split(' ')
)
const MIXED_CASE: Record<string, string> = { 'B.TECH': 'B.Tech', 'M.TECH': 'M.Tech', 'B.SC': 'B.Sc', 'M.SC': 'M.Sc', 'PH.D': 'Ph.D', SAAS: 'SaaS' }
const SMALL_WORDS = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'in', 'of', 'on', 'or', 'the', 'to', 'using', 'via', 'with'])
const PLACEHOLDER = /^(title|project (title|name)|untitled( project)?|name|heading|description|n\/?a|tbd|todo|none|lorem ipsum.*)$/i
const BULLETS = /[•·▪●○►■□◆➢➤✓✔]+/g

const isAllCaps = (s: string) => (s.match(/[A-Z]/g)?.length ?? 0) > 3 && !/[a-z]/.test(s)
/** One ALL-CAPS word in readable case: acronyms and words with digits stay, the rest is lowercased. */
const lowerWord = (w: string): string => {
  if (/[/-]/.test(w) && w.length > 1) return w.split(/([/-])/).map(lowerWord).join('') // "UI/UX", "FULL-STACK"
  const core = w.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9]+$/g, '')
  if (MIXED_CASE[core]) return w.replace(core, MIXED_CASE[core])
  if (ACRONYMS.has(core) || /\d/.test(core)) return w
  // Plural acronym: "APIS" → "APIs".
  return core.endsWith('S') && ACRONYMS.has(core.slice(0, -1)) ? w.replace(core, core.slice(0, -1) + 's') : w.toLowerCase()
}
const capitalise = (w: string) => w.replace(/[a-z]/, (c) => c.toUpperCase())

/**
 * A heading-sized string made presentable: whitespace collapsed, stray bullets and trailing punctuation removed,
 * ALL CAPS turned into Title Case (acronyms kept). Returns '' for placeholders such as "TITLE" or "N/A".
 */
export function cleanTitle(value: string | null | undefined): string {
  let s = (text(value) ?? '').replace(BULLETS, ' ').replace(/\s+/g, ' ').trim()
  s = s.replace(/^[\s\-–—*>:.,;]+/, '').replace(/[\s\-–—:.,;]+$/, '')
  if (!s || PLACEHOLDER.test(s)) return ''
  // A sentence fragment used as a title still starts with a capital ("iPhone app" is left alone).
  if (!isAllCaps(s)) return /^[a-z]+\b/.test(s) ? capitalise(s) : s
  return s
    .split(' ')
    .map((w, i) => {
      const lower = lowerWord(w)
      if (i > 0 && SMALL_WORDS.has(lower)) return lower
      // Capitalise each lowered part ("Ui/Ux" never happens: acronym parts were kept as they are).
      return lower.split(/([/-])/).map((part) => (part === part.toLowerCase() ? capitalise(part) : part)).join('')
    })
    .join(' ')
}

/**
 * Body text made presentable: line breaks and repeated spaces collapsed, bullets removed, and ALL-CAPS runs
 * of three or more words turned into sentence case (acronyms kept). Returns '' for placeholders.
 */
export function cleanParagraph(value: string | null | undefined): string {
  let s = (text(value) ?? '').replace(BULLETS, ' ').replace(/\s+/g, ' ').trim()
  // A leftover field label in front of the text ("TITLE – ...", "Description: ...").
  s = s.replace(/^(title|description|abstract)\s*[–—:-]\s*/i, '')
  if (!s || PLACEHOLDER.test(s) || !/[A-Za-z]{2}/.test(s)) return ''
  // Shouted runs inside otherwise normal text ("BRINGING X TO LIFE – THROUGH AI") are lowered as well.
  s = s.replace(/(?:[A-Z][A-Z0-9.&'’/()-]*[\s,–—-]+){2,}[A-Z][A-Z0-9.&'’/()-]*(?![a-z])/g, (run) => (isAllCaps(run) ? run.split(' ').map(lowerWord).join(' ') : run))
  // Sentence starts get their capital back.
  return s.replace(/(^|[.!?]\s+)([a-z])/g, (_, lead: string, c: string) => lead + c.toUpperCase())
}

/**
 * Shortens to at most `maxChars`. Ends on a full sentence when one finishes in the second half of the
 * limit; otherwise on the last whole word, with "…". Never cuts a word (unless one word is longer than the limit).
 */
export function clampText(value: string, maxChars: number): string {
  const s = value.trim()
  if (s.length <= maxChars) return s
  const cut = s.slice(0, maxChars + 1)
  const sentenceEnd = Math.max(...['. ', '! ', '? '].map((end) => cut.lastIndexOf(end)))
  if (sentenceEnd >= maxChars / 2) return cut.slice(0, sentenceEnd + 1)
  const wordEnd = cut.lastIndexOf(' ')
  const kept = wordEnd > 0 ? cut.slice(0, wordEnd) : s.slice(0, maxChars - 1)
  return kept.replace(/[\s.,;:–—-]+$/, '') + '…'
}

// Resume section headings that sometimes get swept into the summary. Everything from the first one on is dropped.
const SECTION_START = /\b(EDUCATIONAL QUALIFICATIONS?|ACADEMIC (QUALIFICATIONS?|DETAILS|PROFILE)|EDUCATION|DECLARATION|PERSONAL (DETAILS|INFORMATION|PROFILE)|TECHNICAL SKILLS|CERTIFICATIONS?|ACHIEVEMENTS|PROJECTS)\b/
const RECORD_WORDS = /\b(degree|university|college|declare|cgpa|percentage|certificate|date of birth)\b/i
const PERSONAL_WORDS = /\b(I|I['’]m|my|me|passionate|experienced?|skilled|build|built|building|develop\w*|design\w*|working|seeking|enjoy\w*|love)\b/i

/** True when text reads like an education record or a declaration rather than a description of the person. */
export function isRecordText(value: string): boolean {
  if (/\b(hereby|declare[sd]?)\b/i.test(value)) return true
  return RECORD_WORDS.test(value) && !PERSONAL_WORDS.test(value)
}

/** A title for a project that has none: the opening words of its description, up to the first break. */
function titleFromDescription(description: string): string {
  const lead = description.replace(/^(title|description|abstract)\s*[–—:-]\s*/i, '').split(/\s[–—-]\s|[.:(]/)[0].trim().split(/\s+/).slice(0, 6).join(' ')
  return cleanTitle(lead.length >= 4 ? lead : '')
}

export interface PolishedPortfolio extends PreparedPortfolio {
  /** Short intro for a hero: at most ~220 characters, ending on a sentence or a whole word. */
  bio: string | null
}

/**
 * Cleans the resume-derived text of a prepared portfolio for display: titles and paragraphs tidied,
 * placeholder projects renamed or dropped, the summary cut off where it runs into other resume sections,
 * and sections left without content removed. Templates opt in by wrapping preparePortfolio().
 */
export function polishPortfolio(data: PreparedPortfolio): PolishedPortfolio {
  const headline = cleanTitle(data.headline) || null
  const projects = data.projects
    .map((p) => {
      const description = cleanParagraph(p.description) || null
      // Titled from the raw description so an ALL-CAPS opening becomes Title Case, not sentence case.
      const name = cleanTitle(p.name) || titleFromDescription(text(p.description) ?? '')
      // A sentence used as a title is cut on a word, so CSS never has to cut it mid-word.
      return { ...p, name: clampText(name, 60), description }
    })
    .filter((p) => p.name)

  let summary = cleanParagraph(data.summary?.split(SECTION_START)[0] ?? data.summary) || null
  // Education or declaration text is not an "about": fall back to the headline and current role.
  if (summary && isRecordText(summary)) {
    const job = data.experience[0]
    const role = job?.role ? `Currently ${job.role}${job.company ? ` at ${job.company}` : ''}.` : null
    summary = joinText([headline ? `${headline}.` : null, role], ' ')
  }
  summary = summary ? clampText(summary, 600) : null

  const kept = (id: SectionId) => (id === 'about' ? !!summary : id === 'projects' ? projects.length > 0 : true)
  return {
    ...data,
    headline,
    summary,
    bio: summary ? clampText(summary, 220) : null,
    projects,
    experience: data.experience.map((e) => ({ ...e, description: cleanParagraph(e.description) || null })),
    sections: data.sections.filter(kept),
  }
}

/** Card-sized version of a description. */
export const cardText = (description: string) => clampText(description, 140)
