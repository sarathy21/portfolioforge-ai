// Single source of truth for portfolio template ids. Safe to import from client and server code.

export const TEMPLATE_IDS = ['terminal', 'executive', 'studio', 'scholar', 'spark', 'bento'] as const;
export type TemplateId = (typeof TEMPLATE_IDS)[number];

export const DEFAULT_TEMPLATE: TemplateId = 'terminal';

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

/** Template suggested in the create flow from the chosen direction and career stage. */
export function recommendTemplate(direction: string, isEarlyCareer: boolean): TemplateId {
  if (isEarlyCareer) return 'bento';
  if (direction === 'creative') return 'studio';
  if (direction === 'professional') return 'executive';
  return 'terminal';
}
