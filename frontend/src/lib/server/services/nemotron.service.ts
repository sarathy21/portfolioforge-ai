import OpenAI from 'openai';
import { z } from 'zod';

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

let openaiInstance: OpenAI | null = null;

function getOpenAIClient() {
  if (!openaiInstance) {
    if (!process.env.NVIDIA_API_KEY) {
      throw new Error('NVIDIA_API_KEY is missing');
    }
    openaiInstance = new OpenAI({
      apiKey: process.env.NVIDIA_API_KEY,
      baseURL: process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1',
    });
  }
  return openaiInstance;
}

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

You MUST call the extract_resume function.

Do not provide a normal prose response.

The output will be used to generate a personalized portfolio.`;

export async function analyzeResume(text: string): Promise<ResumeAnalysis> {
  const openai = getOpenAIClient();
  const model = process.env.NVIDIA_MODEL || 'nvidia/nemotron-3-ultra-550b-a55b';

  let completion;
  try {
    completion = await openai.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Extract the structured information from this resume:\n\n--- RESUME START ---\n${text}\n--- RESUME END ---` }
      ],
      temperature: 0,
      max_tokens: 4096,
      tools: [
        {
          type: "function",
          function: {
            name: "extract_resume",
            description: "Extract structured information from the supplied resume without inventing information.",
            parameters: RESUME_ANALYSIS_JSON_SCHEMA as any
          }
        }
      ],
      tool_choice: {
        type: "function",
        function: {
          name: "extract_resume"
        }
      }
    });
  } catch (error: any) {
    throw new Error('OpenAI API request failed: ' + error.message);
  }

  const toolCalls = completion.choices[0]?.message?.tool_calls;
  if (!toolCalls || toolCalls.length === 0) {
    throw new Error('Nemotron did not return structured resume data');
  }

  const extractCall = toolCalls.find((call) => call.type === 'function' && call.function.name === 'extract_resume');
  if (!extractCall || extractCall.type !== 'function') {
    throw new Error('Nemotron did not return structured resume data');
  }

  // Debug Output
  console.log("Tool call exists:", !!extractCall);
  console.log("Tool function name:", extractCall.function.name);

  let parsedJson;
  try {
    parsedJson = JSON.parse(extractCall.function.arguments);
  } catch (error: any) {
    throw new Error('Failed to parse model tool arguments as JSON: ' + error.message);
  }

  // Debug Output
  console.log("Nemotron response keys:", Object.keys(parsedJson));

  // Validate strictly against the Zod schema
  const parseResult = ResumeAnalysisSchema.safeParse(parsedJson);
  
  if (!parseResult.success) {
    throw new Error('Model output failed schema validation: ' + parseResult.error.message);
  }

  return parseResult.data;
}
