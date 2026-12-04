import type { ResumeAnalysis } from './nemotron.service';

/**
 * Rule-based resume extraction used when every AI provider fails.
 * Only fills fields it can detect; everything else is null or empty. The user fixes the rest
 * in the visual editor.
 *
 * shortcut: heading/regex heuristics only, so entries are merged when the PDF text has no blank
 * lines between them; upgrade to a layout-aware parser if fallback quality becomes a complaint.
 */

type SectionKey = 'summary' | 'skills' | 'experience' | 'education' | 'projects' | 'certifications';

const SECTION_HEADINGS: Array<[SectionKey, RegExp]> = [
  ['summary', /^(?:professional\s+|career\s+)?(?:summary|objective|profile|about\s+me)\b/i],
  ['skills', /^(?:technical\s+|key\s+|core\s+)?(?:skills|competencies)\b/i],
  ['experience', /^(?:work\s+|professional\s+)?experience\b|^internships?\b|^employment(?:\s+history)?\b/i],
  ['education', /^(?:education|academic\s+(?:background|qualifications?))\b/i],
  ['projects', /^(?:academic\s+|personal\s+|key\s+|selected\s+)?projects\b/i],
  ['certifications', /^(?:certifications?|licenses?(?:\s*(?:&|and)\s*certifications?)?)\b/i],
];

const BULLET_RE = /^[•·▪●◦‣\-*–]\s*/;
const MONTH = '(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\\.?';
const DATE = `(?:${MONTH}\\s*'?(?:19|20)?\\d{2}|\\d{1,2}[/.-](?:19|20)\\d{2}|(?:19|20)\\d{2})`;
const DATE_RANGE_RE = new RegExp(
  `(${DATE})\\s*(?:-|–|—|to)\\s*(${DATE}|present|current|now|ongoing)`,
  'i'
);
const DATE_RE = new RegExp(DATE, 'i');
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_CANDIDATE_RE = /(?:\+\d{1,3}[\s.-]?)?\(?\d[\d\s().-]{7,16}\d/g;
const LINKEDIN_RE = /(?:https?:\/\/)?(?:[\w-]+\.)?linkedin\.com\/[^\s|,;)]+/i;
const GITHUB_RE = /(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s|,;)]+/i;
const URL_RE = /(?:https?:\/\/|www\.)[^\s|,;)]+/gi;
const INSTITUTION_RE = /universit|college|institut|school|academy|vidyalaya|\biit\b|\bnit\b/i;
const DEGREE_RE =
  /\b(?:b\.?\s?tech|m\.?\s?tech|b\.?\s?e\.?|m\.?\s?e\.?|b\.?\s?sc|m\.?\s?sc|b\.?\s?com|m\.?\s?com|bca|mca|mba|bba|ph\.?\s?d|bachelor|master|diploma|associate|hsc|sslc|higher\s+secondary|secondary|class\s+(?:x|xii|10|12))/i;
const TECH_LINE_RE = /^(?:tech(?:nologies|\s*stack)?|tools|stack|built\s+with)\s*:\s*(.+)$/i;
const SPLIT_RE = /\s+(?:at|@)\s+|\s+[|–—-]\s+|\s*,\s*/;

interface Block {
  lines: string[];
  bullets: string[];
}

function withProtocol(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function clean(s: string | undefined | null): string | null {
  const v = (s ?? '').replace(/\s+/g, ' ').replace(/^[\s|,:;–—-]+|[\s|,:;–—-]+$/g, '');
  return v === '' ? null : v;
}

function findPhone(text: string): string | null {
  for (const match of text.match(PHONE_CANDIDATE_RE) ?? []) {
    const digits = match.replace(/\D/g, '');
    // 10 digits (India local) up to 13 (with country code); excludes date ranges like 2019-2023.
    if (digits.length >= 10 && digits.length <= 13 && !DATE_RANGE_RE.test(match)) {
      return match.trim();
    }
  }
  return null;
}

function detectHeading(line: string): { key: SectionKey; rest: string } | null {
  for (const [key, re] of SECTION_HEADINGS) {
    const m = line.match(re);
    if (!m) continue;
    const after = line.slice(m[0].length).trim();
    // A heading is either the whole line or followed by a colon with inline content.
    if (after === '' || after === ':') return { key, rest: '' };
    if (after.startsWith(':')) return { key, rest: after.slice(1).trim() };
  }
  return null;
}

function splitSections(lines: string[]): { header: string[]; sections: Map<SectionKey, string[]> } {
  const header: string[] = [];
  const sections = new Map<SectionKey, string[]>();
  let current: string[] = header;
  for (const line of lines) {
    const heading = detectHeading(line.trim());
    if (heading) {
      current = sections.get(heading.key) ?? [];
      sections.set(heading.key, current);
      if (heading.rest) current.push(heading.rest);
      continue;
    }
    current.push(line);
  }
  return { header, sections };
}

/** Header lines with following bullets form one block; blank lines or a new header line after bullets start the next. Orphan bullets are their own block. */
function toBlocks(lines: string[]): Block[] {
  const blocks: Block[] = [];
  let current: Block | null = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      current = null;
      continue;
    }
    if (BULLET_RE.test(line)) {
      const text = line.replace(BULLET_RE, '').trim();
      if (!text) continue;
      if (current && current.lines.length > 0) {
        current.bullets.push(text);
      } else {
        blocks.push({ lines: [text], bullets: [] });
        current = null;
      }
      continue;
    }
    if (!current || current.bullets.length > 0) {
      current = { lines: [], bullets: [] };
      blocks.push(current);
    }
    current.lines.push(line);
  }
  return blocks;
}

function extractDates(text: string): { start: string | null; end: string | null; rest: string } {
  const range = text.match(DATE_RANGE_RE);
  if (range) {
    return { start: range[1].trim(), end: range[2].trim(), rest: text.replace(range[0], ' ') };
  }
  const single = text.match(DATE_RE);
  if (single) return { start: null, end: single[0].trim(), rest: text.replace(single[0], ' ') };
  return { start: null, end: null, rest: text };
}

function parts(line: string): string[] {
  return line.split(SPLIT_RE).map((p) => clean(p)).filter((p): p is string => p !== null);
}

function parseExperience(block: Block): ResumeAnalysis['experience'][number] | null {
  const dates = extractDates(block.lines.join('\n'));
  const lines = dates.rest.split('\n').map((l) => clean(l)).filter((l): l is string => l !== null);
  if (lines.length === 0) return null;
  const first = parts(lines[0]);
  const role = first[0] ?? lines[0];
  const company = first[1] ?? lines[1] ?? '';
  const consumed = first[1] ? 1 : 2;
  const description = clean(lines.slice(consumed).join(' '));
  return {
    company,
    role,
    location: null,
    startDate: dates.start ?? dates.end,
    endDate: dates.start ? dates.end : null,
    description,
    achievements: block.bullets,
  };
}

function parseEducation(block: Block): ResumeAnalysis['education'][number] | null {
  const dates = extractDates(block.lines.concat(block.bullets).join('\n'));
  const segments = dates.rest
    .split('\n')
    .flatMap((l) => l.split(/\s*[|,–—]\s*|\s+-\s+/))
    .map((s) => clean(s))
    .filter((s): s is string => s !== null);
  if (segments.length === 0) return null;
  const institution = segments.find((s) => INSTITUTION_RE.test(s)) ?? segments[0];
  const degreeText = segments.find((s) => s !== institution && DEGREE_RE.test(s)) ?? null;
  const fieldMatch = degreeText?.match(/\bin\s+(.+)$/i);
  return {
    institution,
    degree: degreeText ? clean(fieldMatch ? degreeText.slice(0, fieldMatch.index) : degreeText) : null,
    field: clean(fieldMatch?.[1]),
    startDate: dates.start,
    endDate: dates.end,
  };
}

function parseProject(block: Block): ResumeAnalysis['projects'][number] | null {
  const all = block.lines.concat(block.bullets);
  const text = all.join('\n');
  const github = text.match(GITHUB_RE)?.[0] ?? null;
  const url = (text.match(URL_RE) ?? []).find((u) => !GITHUB_RE.test(u)) ?? null;
  const technologies: string[] = [];
  const descriptionLines: string[] = [];
  for (const line of all.slice(1)) {
    const tech = line.match(TECH_LINE_RE);
    if (tech) technologies.push(...tech[1].split(/\s*[,|]\s*/).map((t) => t.trim()).filter(Boolean));
    else descriptionLines.push(line);
  }
  const [head, ...headRest] = all[0].replace(URL_RE, '').replace(GITHUB_RE, '').split(/\s+[|–—-]\s+|:\s+/);
  const name = clean(head);
  if (!name) return null;
  const parenTech = name.match(/\(([^)]+)\)\s*$/);
  if (parenTech && technologies.length === 0) {
    technologies.push(...parenTech[1].split(/\s*,\s*/).filter(Boolean));
  }
  return {
    name: clean(parenTech ? name.slice(0, parenTech.index) : name) ?? name,
    description: clean([headRest.join(' - '), ...descriptionLines].join(' ').replace(URL_RE, '')),
    technologies,
    url: url ? withProtocol(url) : null,
    github: github ? withProtocol(github) : null,
  };
}

function parseCertification(block: Block): ResumeAnalysis['certifications'][number] | null {
  const text = block.lines.concat(block.bullets).join(' ');
  const credential = text.match(URL_RE)?.[0] ?? null;
  const dates = extractDates(text.replace(URL_RE, ''));
  const [name, issuer] = dates.rest.split(/\s+[|–—-]\s+|\s*,\s*|\s+by\s+/i).map((s) => clean(s));
  if (!name) return null;
  return {
    name,
    issuer: issuer ?? null,
    date: dates.end,
    credentialUrl: credential ? withProtocol(credential) : null,
  };
}

function parseSkills(lines: string[]): ResumeAnalysis['skills'] {
  const seen = new Set<string>();
  const skills: ResumeAnalysis['skills'] = [];
  for (const line of lines) {
    // Drop a leading label such as "Languages:".
    const body = line.replace(BULLET_RE, '').replace(/^[^:,]{1,30}:\s*/, '');
    for (const piece of body.split(/[,|•·▪●;\n]/)) {
      const name = clean(piece);
      if (!name || name.length > 40) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      skills.push({ name, category: null, proficiency: null });
    }
  }
  return skills;
}

function nonNull<T>(items: Array<T | null>): T[] {
  return items.filter((i): i is T => i !== null);
}

export function extractResumeWithRules(text: string): ResumeAnalysis {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const { header, sections } = splitSections(lines);

  const email = text.match(EMAIL_RE)?.[0] ?? null;
  const linkedin = text.match(LINKEDIN_RE)?.[0] ?? null;
  const github = text.match(GITHUB_RE)?.[0] ?? null;
  const headerText = header.join('\n');
  const website =
    (headerText.match(URL_RE) ?? []).find((u) => !LINKEDIN_RE.test(u) && !GITHUB_RE.test(u)) ?? null;

  // Name: the first non-empty line, minus any contact details on the same line.
  const firstLine = lines.find((l) => l.trim() !== '') ?? '';
  const nameCandidate = clean(firstLine.split(/\s*[|•,]\s*/)[0]);
  const name =
    nameCandidate &&
    nameCandidate.length <= 60 &&
    !EMAIL_RE.test(nameCandidate) &&
    !/\d|https?:|www\./i.test(nameCandidate) &&
    !detectHeading(nameCandidate)
      ? nameCandidate
      : null;

  const section = (key: SectionKey) => sections.get(key) ?? [];

  return {
    personal: {
      name,
      email,
      phone: findPhone(text),
      location: null,
      linkedin: linkedin ? withProtocol(linkedin) : null,
      github: github ? withProtocol(github) : null,
      website: website ? withProtocol(website) : null,
    },
    professional: {
      headline: null,
      summary: clean(section('summary').map((l) => l.replace(BULLET_RE, '')).join(' ')),
    },
    skills: parseSkills(section('skills')),
    experience: nonNull(toBlocks(section('experience')).map(parseExperience)),
    education: nonNull(toBlocks(section('education')).map(parseEducation)),
    projects: nonNull(toBlocks(section('projects')).map(parseProject)),
    certifications: nonNull(toBlocks(section('certifications')).map(parseCertification)),
  };
}
