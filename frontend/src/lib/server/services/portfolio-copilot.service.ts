import OpenAI from 'openai';
import { z } from 'zod';
import { ResumeAnalysis } from './nemotron.service';

export const CopilotSuggestionSchema = z.object({
  type: z.enum(['rewrite', 'audit']),
  target: z.string(),
  suggested: z.string().optional(),
  reason: z.string().optional(),
  factualChanges: z.boolean().optional(),
  issues: z.array(z.object({
    severity: z.enum(['low', 'medium', 'high']),
    section: z.string(),
    issue: z.string(),
    recommendation: z.string()
  })).optional()
});

export type CopilotSuggestion = z.infer<typeof CopilotSuggestionSchema>;

const COPILOT_TOOL_PARAMETERS = {
  type: "object",
  properties: {
    type: {
      type: "string",
      enum: ["rewrite", "audit"]
    },
    target: {
      type: "string"
    },
    suggested: {
      type: "string",
      description: "The rewritten text (for rewrite actions)"
    },
    reason: {
      type: "string",
      description: "Why this change improves the text"
    },
    factualChanges: {
      type: "boolean",
      description: "True ONLY if you had to infer or add facts not present in the source"
    },
    issues: {
      type: "array",
      items: {
        type: "object",
        properties: {
          severity: { type: "string", enum: ["low", "medium", "high"] },
          section: { type: "string" },
          issue: { type: "string" },
          recommendation: { type: "string" }
        },
        required: ["severity", "section", "issue", "recommendation"]
      }
    }
  },
  required: ["type", "target"]
};

let openaiInstance: OpenAI | null = null;
let groqInstance: OpenAI | null = null;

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

function getGroqClient() {
  if (!groqInstance) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY is missing');
    }
    groqInstance = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: 'https://api.groq.com/openai/v1',
    });
  }
  return groqInstance;
}

const SYSTEM_PROMPT = `You are a strict, expert portfolio writing assistant.

You receive two pieces of context:
1. The user's requested improvement (action/instruction)
2. The relevant factual ResumeAnalysis data (ground truth)

YOUR RULES:
1. You may improve wording, clarity, structure, conciseness, tone, and presentation.
2. You MUST NOT introduce factual information that is not supported by the supplied ResumeAnalysis or current content.
3. Explicitly prohibited to invent: companies, job titles, dates, technologies, project features/metrics, achievements, URLs, performance numbers, availability.
4. If asked to add impressive metrics, refuse to invent metrics, but rewrite the existing text to sound more confident. Set factualChanges=false.
5. If in Technical mode, only mention technologies explicitly present in the data.
6. Return your response purely via the \`copilot_action\` function. Do not return prose.

Use "rewrite" type for text improvements. Use "audit" type for portfolio-wide reviews.`;

export async function runNemotronCopilot(
  action: string,
  target: string,
  currentContent: string,
  instruction: string,
  factualContext: Partial<ResumeAnalysis>
): Promise<CopilotSuggestion> {
  const openai = getOpenAIClient();
  const model = process.env.NVIDIA_MODEL || 'nvidia/nemotron-3-ultra-550b-a55b';

  const userMessage = `
ACTION REQUESTED: ${action}
TARGET: ${target}
USER INSTRUCTION: ${instruction || "Improve this based on the action."}

CURRENT CONTENT:
${currentContent || "(none)"}

FACTUAL GROUND TRUTH (Do not invent outside this):
${JSON.stringify(factualContext, null, 2)}
`;

  const completion = await openai.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userMessage }
    ],
    temperature: 0.2, // low temp for factual adherence
    max_tokens: 1024,
    tools: [
      {
        type: "function",
        function: {
          name: "copilot_action",
          description: "Respond with the AI Copilot suggestion or audit.",
          parameters: COPILOT_TOOL_PARAMETERS
        }
      }
    ],
    tool_choice: {
      type: "function",
      function: {
        name: "copilot_action"
      }
    }
  }, { timeout: 15000 });
  
  const toolCalls = completion.choices[0]?.message?.tool_calls;
  if (!toolCalls || toolCalls.length === 0) {
    throw new Error('AI did not return a structured copilot response');
  }

  const copilotCall = toolCalls.find((call) => call.type === 'function' && call.function.name === 'copilot_action');
  if (!copilotCall || copilotCall.type !== 'function') {
    throw new Error('AI did not return a structured copilot response');
  }

  let parsedJson;
  try {
    parsedJson = JSON.parse(copilotCall.function.arguments);
  } catch (error: any) {
    throw new Error('Failed to parse AI tool arguments as JSON: ' + error.message);
  }

  const parseResult = CopilotSuggestionSchema.safeParse(parsedJson);
  
  if (!parseResult.success) {
    throw new Error('AI_INVALID_RESPONSE: AI output failed schema validation: ' + parseResult.error.message);
  }

  return parseResult.data;
}

export async function runGroqCopilot(
  action: string,
  target: string,
  currentContent: string,
  instruction: string,
  factualContext: Partial<ResumeAnalysis>
): Promise<CopilotSuggestion> {
  const openai = getGroqClient();
  const model = process.env.GROQ_MODEL || 'llama3-70b-8192';

  const userMessage = `
ACTION REQUESTED: ${action}
TARGET: ${target}
USER INSTRUCTION: ${instruction || "Improve this based on the action."}

CURRENT CONTENT:
${currentContent || "(none)"}

FACTUAL GROUND TRUTH (Do not invent outside this):
${JSON.stringify(factualContext, null, 2)}
`;

  const completion = await openai.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userMessage }
    ],
    temperature: 0.2,
    max_tokens: 1024,
    tools: [
      {
        type: "function",
        function: {
          name: "copilot_action",
          description: "Respond with the AI Copilot suggestion or audit.",
          parameters: COPILOT_TOOL_PARAMETERS
        }
      }
    ],
    tool_choice: {
      type: "function",
      function: {
        name: "copilot_action"
      }
    }
  }, { timeout: 15000 });
  
  const toolCalls = completion.choices[0]?.message?.tool_calls;
  if (!toolCalls || toolCalls.length === 0) {
    throw new Error('AI did not return a structured copilot response');
  }

  const copilotCall = toolCalls.find((call) => call.type === 'function' && call.function.name === 'copilot_action');
  if (!copilotCall || copilotCall.type !== 'function') {
    throw new Error('AI did not return a structured copilot response');
  }

  let parsedJson;
  try {
    parsedJson = JSON.parse(copilotCall.function.arguments);
  } catch (error: any) {
    throw new Error('Failed to parse AI tool arguments as JSON: ' + error.message);
  }

  const parseResult = CopilotSuggestionSchema.safeParse(parsedJson);
  
  if (!parseResult.success) {
    throw new Error('AI_INVALID_RESPONSE: AI output failed schema validation: ' + parseResult.error.message);
  }

  return parseResult.data;
}

export async function runCopilot(
  action: string,
  target: string,
  currentContent: string,
  instruction: string,
  factualContext: Partial<ResumeAnalysis>
): Promise<CopilotSuggestion> {
  try {
    return await runNemotronCopilot(action, target, currentContent, instruction, factualContext);
  } catch (error: any) {
    if (error.name === 'APITimeoutError') {
      error.message = 'AI_TIMEOUT: ' + error.message;
    }
    
    if (process.env.AI_FALLBACK_PROVIDER === 'groq') {
      console.log(`[Copilot] Nemotron failed (${error.message}). Falling back to Groq...`);
      try {
        return await runGroqCopilot(action, target, currentContent, instruction, factualContext);
      } catch (fallbackError: any) {
        if (fallbackError.name === 'APITimeoutError') {
          fallbackError.message = 'AI_TIMEOUT: ' + fallbackError.message;
        }
        throw fallbackError;
      }
    }
    
    throw error;
  }
}
