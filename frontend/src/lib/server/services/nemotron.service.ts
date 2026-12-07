import { z } from 'zod';
import { createAiChatCompletion } from './ai-client';
import { extractResumeWithRules } from './resume-rules.service';
import { IMAGE_PATH_RE } from '@/lib/image-upload';

// User-uploaded images. Optional so portfolios saved before images existed still validate.
// Only paths the upload route returns are accepted, so a portfolio can never point at another site or scheme.
const ImageUrl = z.string().regex(IMAGE_PATH_RE, 'Image must be an uploaded image').nullable().optional();
const ImageAlt = z.string().max(200).nullable().optional();

// Zod Schema for ResumeAnalysis
export const ResumeAnalysisSchema = z.object({
  personal: z.object({
    name: z.string().nullable(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
    location: z.string().nullable(),
    linkedin: z.string().nullable(),
    github: z.string().nullable(),
    website: z.string().nullable(),
    heroImage: ImageUrl,
    heroImageAlt: ImageAlt,
    aboutImage: ImageUrl,
    aboutImageAlt: ImageAlt,
  }),
  professional: z.object({
    headline: z.string().nullable(),
    summary: z.string().nullable(),
  }),
  skills: z.array(z.object({
    name: z.string(),
    category: z.string().nullable(),
    proficiency: z.string().nullable(),
  })),
  experience: z.array(z.object({
    company: z.string(),
    role: z.string(),
    location: z.string().nullable(),
    startDate: z.string().nullable(),
    endDate: z.string().nullable(),
    description: z.string().nullable(),
    achievements: z.array(z.string()),
  })),
  education: z.array(z.object({
    institution: z.string(),
    degree: z.string().nullable(),
    field: z.string().nullable(),
    startDate: z.string().nullable(),
    endDate: z.string().nullable(),
  })),
  projects: z.array(z.object({
    name: z.string(),
    description: z.string().nullable(),
    technologies: z.array(z.string()),
    url: z.string().nullable(),
    github: z.string().nullable(),
    image: ImageUrl,
    imageAlt: ImageAlt,
  })),
  certifications: z.array(z.object({
    name: z.string(),
    issuer: z.string().nullable(),
    date: z.string().nullable(),
    credentialUrl: z.string().nullable(),
  })),
});

export type ResumeAnalysis = z.infer<typeof ResumeAnalysisSchema>;

// Explicit JSON Schema for the Function Call Tool
const RESUME_ANALYSIS_JSON_SCHEMA = {
  "type": "object",
  "properties": {
    "personal": {
      "type": "object",
      "properties": {
        "name": {"type": ["string", "null"]},
        "email": {"type": ["string", "null"]},
        "phone": {"type": ["string", "null"]},
        "location": {"type": ["string", "null"]},
        "linkedin": {"type": ["string", "null"]},
        "github": {"type": ["string", "null"]},
        "website": {"type": ["string", "null"]}
      },
      "required": ["name", "email", "phone", "location", "linkedin", "github", "website"]
    },
    "professional": {
      "type": "object",
      "properties": {
        "headline": {"type": ["string", "null"]},
        "summary": {"type": ["string", "null"]}
      },
      "required": ["headline", "summary"]
    },
    "skills": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": {"type": "string"},
          "category": {"type": ["string", "null"]},
          "proficiency": {"type": ["string", "null"]}
        },
        "required": ["name", "category", "proficiency"]
      }
    },
    "experience": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "company": {"type": "string"},
          "role": {"type": "string"},
          "location": {"type": ["string", "null"]},
          "startDate": {"type": ["string", "null"]},
          "endDate": {"type": ["string", "null"]},
          "description": {"type": ["string", "null"]},
          "achievements": {
            "type": "array",
            "items": {"type": "string"}
          }
        },
        "required": ["company", "role", "location", "startDate", "endDate", "description", "achievements"]
      }
    },
    "education": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "institution": {"type": "string"},
          "degree": {"type": ["string", "null"]},
          "field": {"type": ["string", "null"]},
          "startDate": {"type": ["string", "null"]},
          "endDate": {"type": ["string", "null"]}
        },
        "required": ["institution", "degree", "field", "startDate", "endDate"]
      }
    },
    "projects": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": {"type": "string"},
          "description": {"type": ["string", "null"]},
          "technologies": {
            "type": "array",
            "items": {"type": "string"}
          },
          "url": {"type": ["string", "null"]},
          "github": {"type": ["string", "null"]}
        },
        "required": ["name", "description", "technologies", "url", "github"]
      }
    },
    "certifications": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": {"type": "string"},
          "issuer": {"type": ["string", "null"]},
          "date": {"type": ["string", "null"]},
          "credentialUrl": {"type": ["string", "null"]}
        },
        "required": ["name", "issuer", "date", "credentialUrl"]
      }
    }
  },
  "required": ["personal", "professional", "skills", "experience", "education", "projects", "certifications"]
};

const SYSTEM_PROMPT = `You are an expert resume information extraction engine.

Read the supplied resume carefully.

Extract only information explicitly supported by the resume.

Never invent:
- companies
- job titles
- dates
- education
- certifications
- technologies
- achievements
- URLs

If a scalar value is unavailable, return null.

If a collection is unavailable, return an empty array.

Do not provide a normal prose response.

The output will be used to generate a personalized portfolio.`;

// shortcut: Groq's free tier for openai/gpt-oss-120b allows 8,000 tokens per minute (input + max_tokens).
// ~12,000 chars (~3,000 tokens) of resume + prompt/tool schema (~1,500) + 2,500 output stays under it.
// Raise both limits if the Groq plan is upgraded or a provider with a larger budget becomes primary.
const MAX_RESUME_CHARS = 12000;
const MAX_EXTRACTION_TOKENS = 2500;

/**
 * Extracts structured resume data with AI, falling back to rule-based extraction when every
 * AI provider fails or returns invalid data. Throws only for empty input.
 */
export async function analyzeResume(text: string): Promise<ResumeAnalysis> {
  if (!text || !text.trim()) {
    throw new Error('Resume text is empty');
  }

  try {
    return await analyzeResumeWithAi(text.slice(0, MAX_RESUME_CHARS));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`[ResumeAnalysis] AI extraction failed, using rule-based fallback: ${message}`);
    return extractResumeWithRules(text);
  }
}

async function analyzeResumeWithAi(text: string): Promise<ResumeAnalysis> {
  let result;
  try {
    result = await createAiChatCompletion(
      {
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          {
            role: 'user',
            content: `Extract the structured information from this resume:\n\n--- RESUME START ---\n${text}\n--- RESUME END ---`,
          },
        ],
        temperature: 0,
        max_tokens: MAX_EXTRACTION_TOKENS,
        tools: [
          {
            type: 'function',
            function: {
              name: 'extract_resume',
              description:
                'Extract structured information from the supplied resume without inventing information.',
              parameters: RESUME_ANALYSIS_JSON_SCHEMA as Record<string, unknown>,
            },
          },
        ],
        tool_choice: {
          type: 'function',
          function: {
            name: 'extract_resume',
          },
        },
      },
      {
        timeoutMs: 16000,
        totalBudgetMs: 46000,
        maxNvidiaAttempts: 2,
        allowGroqFallback: true,
      }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Resume analysis AI request failed: ${message}`);
  }

  const { completion, provider, model } = result;
  const toolCalls = completion.choices[0]?.message?.tool_calls;
  if (!toolCalls || toolCalls.length === 0) {
    throw new Error(`${provider}/${model} did not return structured resume data`);
  }

  const extractCall = toolCalls.find(
    (call) => call.type === 'function' && call.function.name === 'extract_resume'
  );
  if (!extractCall || extractCall.type !== 'function') {
    throw new Error(`${provider}/${model} did not return structured resume data`);
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(extractCall.function.arguments);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Failed to parse ${provider}/${model} tool arguments as JSON: ${message}`
    );
  }

  // Validate strictly against the Zod schema before saving
  const parseResult = ResumeAnalysisSchema.safeParse(parsedJson);

  if (!parseResult.success) {
    throw new Error(
      `${provider}/${model} output failed schema validation: ${parseResult.error.message}`
    );
  }

  console.log(
    `[ResumeAnalysis] provider=${provider} model=${model} keys=${Object.keys(parseResult.data).join(',')}`
  );

  return parseResult.data;
}
