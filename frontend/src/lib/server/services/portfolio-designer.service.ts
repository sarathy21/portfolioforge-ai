import type OpenAI from 'openai';
import { PortfolioSpecification, PortfolioSpecificationSchema } from '../schemas/portfolio-specification.schema';
import { ResumeAnalysis } from './nemotron.service';
import { AiChatClient, createAiChatCompletion, setNvidiaClientForTest } from './ai-client';
import { DEFAULT_TEMPLATE_MODE, TEMPLATE_IDS, TemplateId, inferDirection, isTemplateId, recommendTemplate } from '@/lib/template-ids';

// For unit testing dependency injection
export function setOpenAIClientForTest(client: AiChatClient | null) {
  setNvidiaClientForTest(client);
}

const EXPLICIT_TOOL_PARAMETERS = {
  type: "object",
  properties: {
    candidateType: {
      type: "string",
      enum: ["student", "fresher", "experienced", "academic", "hybrid"]
    },
    template: {
      type: "string",
      enum: [...TEMPLATE_IDS]
    },
    theme: {
      type: "object",
      properties: {
        mode: {
          type: "string",
          enum: ["light", "dark"]
        },
        accent: {
          type: "string",
          enum: ["purple", "blue", "emerald", "orange", "rose", "neutral"]
        }
      },
      required: ["mode", "accent"]
    },
    sections: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: {
            type: "string",
            enum: ["hero", "about", "skills", "experience", "projects", "education", "certifications", "contact"]
          },
          enabled: {
            type: "boolean"
          },
          priority: {
            type: "number"
          }
        },
        required: ["id", "enabled", "priority"]
      }
    },
    featuredProjects: {
      type: "array",
      items: {
        type: "string"
      }
    },
    layout: {
      type: "object",
      properties: {
        hero: {
          type: "string",
          enum: ["centered", "split", "left-aligned"]
        },
        skills: {
          type: "string",
          enum: ["grouped", "cloud", "tags", "cards"]
        },
        projects: {
          type: "string",
          enum: ["grid", "featured", "list"]
        },
        education: {
          type: "string",
          enum: ["timeline", "cards", "compact"]
        }
      },
      required: ["hero", "skills", "projects", "education"]
    }
  },
  required: [
    "candidateType",
    "template",
    "theme",
    "sections",
    "featuredProjects",
    "layout"
  ]
};

const SYSTEM_PROMPT = `You are a portfolio information architect.

You receive a validated ResumeAnalysis object.

Your job is ONLY to decide how the portfolio should be presented.

{OVERRIDE_RULES}

You MUST return the design using the design_portfolio function.

You MUST use the exact enum values defined by the function schema.

Do not use alternative words.

Do not invent facts.

Do not create projects.

Do not create skills.

Do not create experience.

featuredProjects may contain ONLY names from ResumeAnalysis.projects.

If ResumeAnalysis.experience is empty, experience.enabled MUST be false.

If ResumeAnalysis.projects is empty, projects.enabled MUST be false.

If ResumeAnalysis.skills is empty, skills.enabled MUST be false.

If ResumeAnalysis.education is empty, education.enabled MUST be false.

If ResumeAnalysis.certifications is empty, certifications.enabled MUST be false.

Hero must always be enabled.

About should be enabled when a professional summary exists.

Contact should be enabled when contact information exists.

Choose the template by the person's field:
- "nebula": developers, software engineers, and CS, IT or MCA students and freshers.
- "terminal": data, DevOps, infrastructure and other technical roles that are not mainly software development.
- "executive": corporate, finance, MBA, consulting, sales, HR and management roles.
- "studio": marketing, content creation, art and other creative roles.
- "crimson": designers, including UI/UX, product and graphic design.
- "ruby": the same people as "crimson"; a lighter, softer layout. Prefer "crimson" unless the user asks for "ruby".
- "cobalt": also designers; a bold blue-and-black layout. Use only if the user asks for "cobalt".
- "journey3d": a scroll-driven 3D journey. Use only if the user asks for "3d".
- "crew": a page built live by animated cursors with a 3D stack. Use only if the user asks for "crew".
- "request": a light editorial page with an arch portrait, numbered chapters and a timeline. Use only if the user asks for "request".
- "prestige": a premium dark-and-gold editorial layout for senior or client-facing people. Use only if the user asks for "prestige" or "premium".
- "scholar": academic, research, teaching and medical or healthcare roles.
- "bento": students and freshers outside software with little or no work experience.
- Only use "spark" when the user explicitly asks for it.

Valid output:

{
  "candidateType": "student",
  "template": "bento",
  "theme": {
    "mode": "light",
    "accent": "purple"
  },
  "sections": [
    {
      "id": "hero",
      "enabled": true,
      "priority": 1
    },
    {
      "id": "about",
      "enabled": true,
      "priority": 2
    },
    {
      "id": "skills",
      "enabled": true,
      "priority": 3
    },
    {
      "id": "projects",
      "enabled": true,
      "priority": 4
    },
    {
      "id": "experience",
      "enabled": false,
      "priority": 5
    },
    {
      "id": "education",
      "enabled": true,
      "priority": 6
    },
    {
      "id": "certifications",
      "enabled": true,
      "priority": 7
    },
    {
      "id": "contact",
      "enabled": true,
      "priority": 8
    }
  ],
  "featuredProjects": [
    "JOB PORTAL SYSTEM"
  ],
  "layout": {
    "hero": "centered",
    "skills": "grouped",
    "projects": "grid",
    "education": "timeline"
  }
}

IMPORTANT:

This is an example of the STRUCTURE.

Do not copy the project name unless it actually exists in the supplied ResumeAnalysis.`;

async function callDesignerAPI(
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[]
): Promise<Record<string, unknown>> {
  const { completion, provider, model } = await createAiChatCompletion(
    {
      messages,
      temperature: 0,
      max_tokens: 2048,
      tools: [
        {
          type: 'function',
          function: {
            name: 'design_portfolio',
            description: 'Design the portfolio presentation structure.',
            parameters: EXPLICIT_TOOL_PARAMETERS,
          },
        },
      ],
      tool_choice: {
        type: 'function',
        function: {
          name: 'design_portfolio',
        },
      },
    },
    {
      timeoutMs: 12000,
      totalBudgetMs: 36000,
      maxNvidiaAttempts: 2,
      allowGroqFallback: true,
    }
  );

  const toolCalls = completion.choices[0]?.message?.tool_calls;
  if (!toolCalls || toolCalls.length === 0) {
    throw new Error(`${provider}/${model} did not return structured portfolio data`);
  }

  const designCall = toolCalls.find(
    (call) => call.type === 'function' && call.function.name === 'design_portfolio'
  );
  if (!designCall || designCall.type !== 'function') {
    throw new Error(`${provider}/${model} did not return structured portfolio data`);
  }

  let parsedJson: Record<string, unknown>;
  try {
    parsedJson = JSON.parse(designCall.function.arguments) as Record<string, unknown>;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Failed to parse ${provider}/${model} tool arguments as JSON: ${message}`
    );
  }

  console.log(`[PortfolioDesigner] provider=${provider} model=${model} status=parsed`);
  return parsedJson;
}

function buildDefaultSections(analysis: ResumeAnalysis) {
  return [
    { id: 'hero' as const, enabled: true, priority: 1 },
    { id: 'about' as const, enabled: !!analysis.professional?.summary, priority: 2 },
    { id: 'skills' as const, enabled: (analysis.skills || []).length > 0, priority: 3 },
    { id: 'projects' as const, enabled: (analysis.projects || []).length > 0, priority: 4 },
    { id: 'experience' as const, enabled: (analysis.experience || []).length > 0, priority: 5 },
    { id: 'education' as const, enabled: (analysis.education || []).length > 0, priority: 6 },
    { id: 'certifications' as const, enabled: (analysis.certifications || []).length > 0, priority: 7 },
    {
      id: 'contact' as const,
      enabled: !!(analysis.personal?.email || analysis.personal?.linkedin || analysis.personal?.github || analysis.personal?.website),
      priority: 8,
    },
  ];
}

const ACADEMIC_RE =
  /\b(ph\.?\s?d|doctoral|postdoc|research(?:er)?|professor|lecturer|teacher|teaching|faculty|scientist|clinical|nurse|nursing|physician|doctor|mbbs|medical|healthcare|pharm)/gi;
function countMatches(text: string, re: RegExp): number {
  return text.match(re)?.length ?? 0;
}

function inferCandidateType(analysis: ResumeAnalysis): PortfolioSpecification['candidateType'] {
  const roleText = [
    analysis.professional?.headline,
    ...(analysis.experience || []).map((e) => e.role),
    ...(analysis.education || []).map((e) => `${e.degree ?? ''} ${e.field ?? ''}`),
  ].join(' ');
  if (countMatches(roleText, ACADEMIC_RE) > 0) return 'academic';
  if ((analysis.experience || []).length > 0) return 'experienced';
  const stillStudying = (analysis.education || []).some((e) => {
    const end = (e.endDate ?? '').toLowerCase();
    const year = Number(end.match(/(19|20)\d{2}/)?.[0]);
    return /present|current|pursuing|expected/.test(end) || year > new Date().getFullYear();
  });
  return stillStudying ? 'student' : 'fresher';
}

/** Deterministic template choice by career stage, then the user's direction, then the person's field. */
function chooseTemplate(
  analysis: ResumeAnalysis,
  candidateType: PortfolioSpecification['candidateType'],
  direction?: string
): TemplateId {
  const text = [
    analysis.professional?.headline,
    analysis.professional?.summary,
    ...(analysis.experience || []).map((e) => e.role),
    ...(analysis.education || []).map((e) => `${e.degree ?? ''} ${e.field ?? ''}`),
    ...(analysis.skills || []).map((s) => s.name),
  ].join(' ');
  const field = direction === 'technical' || direction === 'creative' || direction === 'professional' ? direction : inferDirection(text);
  if (candidateType === 'student' || candidateType === 'fresher') return recommendTemplate(field, true, text);
  if (candidateType === 'academic') return 'scholar';
  return recommendTemplate(field, false, text);
}

export interface DesignPreferences {
  template?: string;
  direction?: string;
  /** Mode to keep (e.g. on regenerate). New portfolios omit it and get the template's default. */
  mode?: 'light' | 'dark';
}

function buildFallbackSpecification(
  analysis: ResumeAnalysis,
  preferences?: DesignPreferences
): PortfolioSpecification {
  const candidateType = inferCandidateType(analysis);
  const chosenTemplate = isTemplateId(preferences?.template)
    ? preferences.template
    : chooseTemplate(analysis, candidateType, preferences?.direction);

  return {
    candidateType,
    template: chosenTemplate,
    theme: {
      mode: preferences?.mode ?? DEFAULT_TEMPLATE_MODE[chosenTemplate],
      accent: chosenTemplate === 'executive' ? 'blue' : 'purple',
    },
    sections: buildDefaultSections(analysis),
    featuredProjects: (analysis.projects || []).slice(0, 3).map((p) => p.name),
    layout: {
      hero: 'centered',
      skills: 'grouped',
      projects: 'grid',
      education: 'timeline',
    },
  };
}

export async function designPortfolio(
  analysis: ResumeAnalysis,
  preferences?: DesignPreferences
): Promise<PortfolioSpecification> {
  let overrideRules = "";
  if (preferences?.template || preferences?.direction) {
    overrideRules = `\nIMPORTANT USER PREFERENCES:`;
    if (preferences.template) {
      overrideRules += `\n- The user has explicitly requested the "${preferences.template}" template. You MUST output exactly "${preferences.template}" for the template field.`;
    }
    if (preferences.direction) {
      overrideRules += `\n- The user has requested a "${preferences.direction}" aesthetic direction. You MUST design the layout, theme, and section priorities to strongly fit this direction.`;
    }
  }

  const finalSystemPrompt = SYSTEM_PROMPT.replace('{OVERRIDE_RULES}', overrideRules);

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: 'system', content: finalSystemPrompt },
    { role: 'user', content: `Design a portfolio presentation for this candidate.\n\nResumeAnalysis:\n\n${JSON.stringify(analysis, null, 2)}` }
  ];

  const existingProjectNames = new Set((analysis.projects || []).map(p => p.name));

  // Single bounded AI call (20s) + deterministic normalization/fallback so Vercel 60s limit is never exceeded
  try {
    const parsedJson = await callDesignerAPI(messages);

    if (parsedJson && typeof parsedJson === 'object') {
      for (const key of ['theme', 'sections', 'featuredProjects', 'layout']) {
        if (typeof parsedJson[key] === 'string') {
          try {
            parsedJson[key] = JSON.parse(parsedJson[key]);
          } catch {
            // leave as-is for default fallback below
          }
        }
      }

      if (!parsedJson.theme || typeof parsedJson.theme !== 'object') {
        parsedJson.theme = { mode: 'dark', accent: 'purple' };
      }
      if (!Array.isArray(parsedJson.sections) || parsedJson.sections.length === 0) {
        parsedJson.sections = buildDefaultSections(analysis);
      }
      if (!Array.isArray(parsedJson.featuredProjects)) {
        parsedJson.featuredProjects = (analysis.projects || []).slice(0, 3).map((p) => p.name);
      } else {
        parsedJson.featuredProjects = parsedJson.featuredProjects.filter((name: string) =>
          existingProjectNames.has(name)
        );
      }
      const defaultLayout = {
        hero: 'centered',
        skills: 'grouped',
        projects: 'grid',
        education: 'timeline',
      };
      parsedJson.layout =
        parsedJson.layout && typeof parsedJson.layout === 'object'
          ? { ...defaultLayout, ...parsedJson.layout }
          : defaultLayout;

      if (isTemplateId(preferences?.template)) {
        parsedJson.template = preferences.template;
      }
    }

    const parseResult = PortfolioSpecificationSchema.safeParse(parsedJson);
    if (parseResult.success) {
      // Keep a mode the caller passes (regenerate); new portfolios start in the template's default mode.
      parseResult.data.theme.mode = preferences?.mode ?? DEFAULT_TEMPLATE_MODE[parseResult.data.template];
      return parseResult.data;
    }

    console.warn('[PortfolioDesigner] AI output failed schema validation; using deterministic fallback:', parseResult.error.message);
    return buildFallbackSpecification(analysis, preferences);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn('[PortfolioDesigner] AI call failed or timed out; using deterministic fallback:', message);
    return buildFallbackSpecification(analysis, preferences);
  }
}
