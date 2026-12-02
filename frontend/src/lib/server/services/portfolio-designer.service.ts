import { PortfolioSpecification, PortfolioSpecificationSchema } from '../schemas/portfolio-specification.schema';
import { ResumeAnalysis } from './nemotron.service';
import { createNvidiaChatCompletion, setNvidiaClientForTest } from './ai-client';

// For unit testing dependency injection
export function setOpenAIClientForTest(client: any) {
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
      enum: ["modern-developer", "professional", "minimal"]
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

Valid output:

{
  "candidateType": "student",
  "template": "modern-developer",
  "theme": {
    "mode": "dark",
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

async function callDesignerAPI(messages: any[]): Promise<any> {
  const completion = await createNvidiaChatCompletion({
    messages,
    temperature: 0,
    max_tokens: 2048,
    tools: [
      {
        type: "function",
        function: {
          name: "design_portfolio",
          description: "Design the portfolio presentation structure.",
          parameters: EXPLICIT_TOOL_PARAMETERS
        }
      }
    ],
    tool_choice: {
      type: "function",
      function: {
        name: "design_portfolio"
      }
    }
  });
  
  const toolCalls = completion.choices[0]?.message?.tool_calls;
  if (!toolCalls || toolCalls.length === 0) {
    throw new Error('Nemotron did not return structured portfolio data');
  }

  const designCall = toolCalls.find((call) => call.type === 'function' && call.function.name === 'design_portfolio');
  if (!designCall || designCall.type !== 'function') {
    throw new Error('Nemotron did not return structured portfolio data');
  }

  /* Temporary Debugging
  console.log({
    toolName: designCall.function.name,
    argumentType: typeof designCall.function.arguments,
    argumentKeys: Object.keys(JSON.parse(designCall.function.arguments || "{}")),
    rawArgumentLength: designCall.function.arguments?.length
  });
  */

  let parsedJson;
  try {
    parsedJson = JSON.parse(designCall.function.arguments);
  } catch (error: any) {
    throw new Error('Failed to parse model tool arguments as JSON: ' + error.message);
  }

  return parsedJson;
}

export async function designPortfolio(
  analysis: ResumeAnalysis,
  preferences?: { template?: string; direction?: string }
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

  let messages = [
    { role: 'system', content: finalSystemPrompt },
    { role: 'user', content: `Design a portfolio presentation for this candidate.\n\nResumeAnalysis:\n\n${JSON.stringify(analysis, null, 2)}` }
  ];

  let parsedJson;
  let validationError: Error | null = null;
  let spec: PortfolioSpecification | null = null;

  // Maximum 2 attempts (1 initial + 1 retry)
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      parsedJson = await callDesignerAPI(messages);

      // Coerce stringified nested fields and fill safe defaults if the model omits optional-looking fields
      if (parsedJson && typeof parsedJson === 'object') {
        for (const key of ['theme', 'sections', 'featuredProjects', 'layout']) {
          if (typeof parsedJson[key] === 'string') {
            try {
              parsedJson[key] = JSON.parse(parsedJson[key]);
            } catch {
              // leave as-is for Zod validation or default fallback
            }
          }
        }

        if (!parsedJson.theme || typeof parsedJson.theme !== 'object') {
          parsedJson.theme = { mode: 'dark', accent: 'purple' };
        }
        if (!Array.isArray(parsedJson.featuredProjects)) {
          parsedJson.featuredProjects = (analysis.projects || []).slice(0, 3).map((p) => p.name);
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
      }

      const parseResult = PortfolioSpecificationSchema.safeParse(parsedJson);
      
      if (!parseResult.success) {
        throw new Error('Model output failed schema validation: ' + parseResult.error.message);
      }
      
      spec = parseResult.data;
      break; // Success!

    } catch (error: any) {
      validationError = error;
      
      if (attempt === 1) {
        // Prepare retry message
        messages.push({
          role: 'user',
          content: `The previous tool call did not conform to the required function schema.

Call design_portfolio again.

Use EXACTLY the enum values defined by the function.

Every required field must be present.

theme MUST be an object.

sections MUST be an array of objects.

featuredProjects MUST be an array.

layout MUST be an object.

Do not provide prose.`
        });
      }
    }
  }

  if (!spec) {
    throw validationError || new Error('Failed to generate valid portfolio specification after retries');
  }

  // 3. FEATURED PROJECTS VERIFICATION
  const existingProjectNames = new Set((analysis.projects || []).map(p => p.name));
  for (const featured of spec.featuredProjects) {
    if (!existingProjectNames.has(featured)) {
      throw new Error(`Invented project rejected: Featured project "${featured}" does not exist in ResumeAnalysis`);
    }
  }

  return spec;
}
