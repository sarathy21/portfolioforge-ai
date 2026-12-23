// Single source of truth for portfolio template ids. Safe to import from client and server code.

export const TEMPLATE_IDS = ['ruby', 'cobalt', 'lumina', 'terminal', 'executive', 'studio', 'scholar', 'spark', 'bento', 'crimson', 'nebula', 'request', 'prestige', 'journey3d', 'crew'] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const DEFAULT_TEMPLATE: TemplateId = 'terminal';

/** Templates that need a subscription to create or switch to. Previewing stays free. */
export const PREMIUM_TEMPLATE_IDS: readonly TemplateId[] = ['nebula', 'request', 'prestige', 'journey3d', 'crew'];
export const PREMIUM_PRICE = '₹209 / month';
export const PREMIUM_REQUIRED_MESSAGE = `This is a premium template. Subscribe (${PREMIUM_PRICE}) on the Templates page to use it.`;

/** Ids stored by older versions of the app. Existing database rows still contain them. */
export const LEGACY_TEMPLATE_MAP: Record<string, TemplateId> = {
  'modern-developer': 'terminal',
  professional: 'executive',
  minimal: 'studio',
};

/** Theme mode a new portfolio starts with for each template. */
export const DEFAULT_TEMPLATE_MODE: Record<TemplateId, 'light' | 'dark'> = {
  terminal: 'dark',
  executive: 'light',
  studio: 'light',
  scholar: 'light',
  spark: 'light',
  bento: 'light',
  crimson: 'light',
  nebula: 'dark',
  ruby: 'light',
  cobalt: 'light',
  lumina: 'light',
  request: 'light',
  journey3d: 'light',
  crew: 'dark',
  prestige: 'dark',
};

export function isTemplateId(value: unknown): value is TemplateId {
  return typeof value === 'string' && (TEMPLATE_IDS as readonly string[]).includes(value);
}

/** Maps legacy ids to their replacement; anything unknown becomes the default template. */
export function normalizeTemplateId(value: unknown): TemplateId {
  if (isTemplateId(value)) return value;
  if (typeof value === 'string' && LEGACY_TEMPLATE_MAP[value]) return LEGACY_TEMPLATE_MAP[value];
  return DEFAULT_TEMPLATE;
}

const CREATIVE_RE =
  /\b(design(?:er)?|figma|photoshop|illustrator|ui\/ux|ux|branding|brand|marketing|seo|content|copywrit\w*|artist|illustration|video|motion graphics|creative|social media)\b/gi;
const BUSINESS_RE =
  /\b(finance|financial|accounting|accountant|mba|consult\w*|sales|hr|human resources|recruit\w*|operations|business|banking|audit\w*|management|manager|strategy|excel)\b/gi;
const TECH_RE =
  /\b(developer|engineer(?:ing)?|software|programming|javascript|typescript|python|java|react|node(?:\.js)?|devops|data|machine learning|cloud|aws|sql|backend|frontend|kubernetes|docker|api)\b/gi;

/** Field of work from free text (headline, summary, roles, skills). Ties go to technical. */
export function inferDirection(text: string): 'technical' | 'creative' | 'professional' {
  const scores: Array<['technical' | 'creative' | 'professional', number]> = [
    ['technical', text.match(TECH_RE)?.length ?? 0],
    ['creative', text.match(CREATIVE_RE)?.length ?? 0],
    ['professional', text.match(BUSINESS_RE)?.length ?? 0],
  ];
  return scores.reduce((best, cur) => (cur[1] > best[1] ? cur : best))[0];
}

/** Template suggested for a stored resume analysis, e.g. "Recommended for you" in the gallery. */
export function recommendForAnalysis(analysis: {
  professional?: { headline?: string | null; summary?: string | null } | null;
  experience?: Array<{ role?: string | null }> | null;
  skills?: Array<{ name?: string | null }> | null;
}): TemplateId {
  const text = [
    analysis.professional?.headline,
    analysis.professional?.summary,
    ...(analysis.experience ?? []).map((e) => e.role),
    ...(analysis.skills ?? []).map((s) => s.name),
  ].join(' ');
  return recommendTemplate(inferDirection(text), !(analysis.experience ?? []).length, text);
}

const DESIGNER_RE = /\b(designer|web design(?:er)?|ui\/ux|ux|ui design|product design|graphic design|figma)\b/i;

// Technical work plus the degrees CS and MCA students list before they have any experience.
const DEVELOPER_RE = /\b(developer|engineer(?:ing)?|software|programming|javascript|typescript|python|java|react|node(?:\.js)?|devops|machine learning|cloud|aws|sql|backend|frontend|full[- ]?stack|docker|api|html|css|computer science|computer applications|mca|bca)\b/i;

/**
 * Template suggested from the chosen direction and career stage. `text` (headline, roles, skills) decides
 * the finer split: developers, engineers and CS/MCA students and freshers get Nebula; designers and UI/UX
 * people get Lumina; other creative work (marketing, content) keeps Studio.
 */
export function recommendTemplate(direction: string, isEarlyCareer: boolean, text = ''): TemplateId {
  const developer = direction === 'technical' && DEVELOPER_RE.test(text);
  if (isEarlyCareer) return developer ? 'nebula' : 'bento';
  if (direction === 'creative' && DESIGNER_RE.test(text)) return 'lumina';
  if (direction === 'creative') return 'studio';
  if (direction === 'professional') return 'executive';
  return developer ? 'nebula' : 'terminal';
}
