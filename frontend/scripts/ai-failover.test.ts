import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import type OpenAI from 'openai';

import {
  AllAiProvidersFailedError,
  DEFAULT_GROQ_MODEL,
  DEFAULT_NVIDIA_MODEL,
  FALLBACK_NVIDIA_MODEL,
  createAiChatCompletion,
  resetAiClientsForTest,
  setGroqClientForTest,
  setNvidiaClientForTest,
} from '../src/lib/server/services/ai-client';
import { analyzeResume, ResumeAnalysisSchema } from '../src/lib/server/services/nemotron.service';
import { runCopilot } from '../src/lib/server/services/portfolio-copilot.service';
import { designPortfolio } from '../src/lib/server/services/portfolio-designer.service';

const VALID_RESUME_ANALYSIS = {
  personal: {
    name: 'Alex Rivera',
    email: 'alex@example.com',
    phone: '+1-555-0100',
    location: 'San Francisco, CA',
    linkedin: 'https://linkedin.com/in/alexrivera',
    github: 'https://github.com/alexrivera',
    website: null,
  },
  professional: {
    headline: 'Senior Software Engineer',
    summary: 'Full-stack engineer specializing in TypeScript and distributed systems.',
  },
  skills: [{ name: 'TypeScript', category: 'Languages', proficiency: 'Expert' }],
  experience: [
    {
      company: 'Acme Corp',
      role: 'Senior Engineer',
      location: 'Remote',
      startDate: '2022-01',
      endDate: 'Present',
      description: 'Built resilient cloud APIs.',
      achievements: ['Reduced p99 latency by 35%'],
    },
  ],
  education: [
    {
      institution: 'State University',
      degree: 'B.S.',
      field: 'Computer Science',
      startDate: '2016',
      endDate: '2020',
    },
  ],
  projects: [
    {
      name: 'PortfolioForge',
      description: 'AI resume-to-portfolio builder',
      technologies: ['Next.js', 'PostgreSQL'],
      url: null,
      github: 'https://github.com/alexrivera/portfolioforge',
    },
  ],
  certifications: [],
};

function makeToolCompletion(
  toolName: string,
  args: unknown
): OpenAI.Chat.Completions.ChatCompletion {
  return {
    id: 'chatcmpl-test',
    object: 'chat.completion',
    created: Math.floor(Date.now() / 1000),
    model: 'test-model',
    choices: [
      {
        index: 0,
        finish_reason: 'tool_calls',
        logprobs: null,
        message: {
          role: 'assistant',
          content: null,
          refusal: null,
          tool_calls: [
            {
              id: 'call_1',
              type: 'function',
              function: {
                name: toolName,
                arguments: typeof args === 'string' ? args : JSON.stringify(args),
              },
            },
          ],
        },
      },
    ],
  };
}

function makeHttpError(status: number, message: string): Error & { status: number } {
  const err = new Error(message) as Error & { status: number };
  err.status = status;
  return err;
}

afterEach(() => {
  resetAiClientsForTest();
});

test('1. NVIDIA primary succeeds without invoking Groq', async () => {
  const nvidiaModels: string[] = [];
  let groqCalls = 0;

  setNvidiaClientForTest({
    chat: {
      completions: {
        create: async (params) => {
          nvidiaModels.push(params.model);
          return makeToolCompletion('extract_resume', VALID_RESUME_ANALYSIS);
        },
      },
    },
  });

  setGroqClientForTest({
    chat: {
      completions: {
        create: async () => {
          groqCalls++;
          return makeToolCompletion('extract_resume', VALID_RESUME_ANALYSIS);
        },
      },
    },
  });

  const result = await analyzeResume('Alex Rivera — Senior Software Engineer');
  assert.equal(ResumeAnalysisSchema.safeParse(result).success, true);
  assert.deepEqual(nvidiaModels, [DEFAULT_NVIDIA_MODEL]);
  assert.equal(groqCalls, 0);
});

test('2. NVIDIA primary transient failure falls back to NVIDIA secondary without Groq', async () => {
  const nvidiaModels: string[] = [];
  let groqCalls = 0;

  setNvidiaClientForTest({
    chat: {
      completions: {
        create: async (params) => {
          nvidiaModels.push(params.model);
          if (params.model === DEFAULT_NVIDIA_MODEL) {
            throw makeHttpError(503, 'Service Unavailable');
          }
          return makeToolCompletion('extract_resume', VALID_RESUME_ANALYSIS);
        },
      },
    },
  });

  setGroqClientForTest({
    chat: {
      completions: {
        create: async () => {
          groqCalls++;
          return makeToolCompletion('extract_resume', VALID_RESUME_ANALYSIS);
        },
      },
    },
  });

  const result = await analyzeResume('Alex Rivera — Senior Software Engineer');
  assert.equal(result.personal.name, 'Alex Rivera');
  assert.deepEqual(nvidiaModels, [DEFAULT_NVIDIA_MODEL, FALLBACK_NVIDIA_MODEL]);
  assert.equal(groqCalls, 0);
});

test('3. Both NVIDIA models fail transiently and Groq backup succeeds with structured tool-call', async () => {
  const nvidiaModels: string[] = [];
  const groqPayloads: OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming[] = [];

  setNvidiaClientForTest({
    chat: {
      completions: {
        create: async (params) => {
          nvidiaModels.push(params.model);
          if (params.model === DEFAULT_NVIDIA_MODEL) {
            throw makeHttpError(429, 'Rate limit exceeded');
          }
          throw makeHttpError(504, 'Gateway timeout');
        },
      },
    },
  });

  setGroqClientForTest({
    chat: {
      completions: {
        create: async (params) => {
          groqPayloads.push(params);
          return makeToolCompletion('extract_resume', VALID_RESUME_ANALYSIS);
        },
      },
    },
  });

  const result = await analyzeResume('Alex Rivera — Senior Software Engineer');
  assert.equal(ResumeAnalysisSchema.safeParse(result).success, true);
  assert.deepEqual(nvidiaModels, [DEFAULT_NVIDIA_MODEL, FALLBACK_NVIDIA_MODEL]);
  assert.equal(groqPayloads.length, 1);
  assert.equal(groqPayloads[0].model, process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL);
  const tc = groqPayloads[0].tool_choice;
  assert.equal(typeof tc === 'object' && tc !== null && 'function' in tc ? tc.function.name : undefined, 'extract_resume');
  const firstTool = groqPayloads[0].tools?.[0];
  assert.equal(firstTool && 'function' in firstTool ? firstTool.function.name : undefined, 'extract_resume');
});

test('4. All providers fail throws descriptive error without leaking secrets', async () => {
  setNvidiaClientForTest({
    chat: {
      completions: {
        create: async () => {
          throw makeHttpError(502, 'Bad gateway Bearer nvapi-secret123');
        },
      },
    },
  });

  setGroqClientForTest({
    chat: {
      completions: {
        create: async () => {
          throw makeHttpError(503, 'Groq overloaded gsk_secret456');
        },
      },
    },
  });

  await assert.rejects(
    () => createAiChatCompletion({ messages: [{ role: 'user', content: 'hi' }] }),
    (err: unknown) => {
      assert.ok(err instanceof AllAiProvidersFailedError);
      assert.match(err.message, /All AI providers failed/);
      assert.match(err.message, /nvidia\//);
      assert.match(err.message, /groq\//);
      assert.doesNotMatch(err.message, /nvapi-secret123/);
      assert.doesNotMatch(err.message, /gsk_secret456/);
      return true;
    }
  );
});

test('5. Schema-invalid AI output is rejected and analyzeResume falls back to rule-based extraction', async () => {
  setNvidiaClientForTest({
    chat: {
      completions: {
        create: async () => {
          throw makeHttpError(503, 'NVIDIA down');
        },
      },
    },
  });

  setGroqClientForTest({
    chat: {
      completions: {
        create: async () =>
          makeToolCompletion('extract_resume', {
            personal: { name: 'Missing fields' },
          }),
      },
    },
  });

  const result = await analyzeResume('Alex Rivera\nalex@example.com');
  assert.equal(ResumeAnalysisSchema.safeParse(result).success, true);
  assert.equal(result.personal.name, 'Alex Rivera');
  assert.equal(result.personal.email, 'alex@example.com');
  // The invalid AI payload must not leak through.
  assert.equal(result.professional.headline, null);
});

test('6. NVIDIA 401 skips the second NVIDIA model and fails over to Groq', async () => {
  const nvidiaModels: string[] = [];
  let groqCalls = 0;

  setNvidiaClientForTest({
    chat: {
      completions: {
        create: async (params) => {
          nvidiaModels.push(params.model);
          throw makeHttpError(401, 'Invalid NVIDIA API key');
        },
      },
    },
  });

  setGroqClientForTest({
    chat: {
      completions: {
        create: async () => {
          groqCalls++;
          return makeToolCompletion('extract_resume', VALID_RESUME_ANALYSIS);
        },
      },
    },
  });

  const result = await createAiChatCompletion({ messages: [{ role: 'user', content: 'hi' }] });
  assert.equal(result.provider, 'groq');
  assert.deepEqual(nvidiaModels, [DEFAULT_NVIDIA_MODEL]);
  assert.equal(groqCalls, 1);
});

test('6b. Missing NVIDIA_API_KEY with a Groq key set uses Groq', async () => {
  const savedKey = process.env.NVIDIA_API_KEY;
  delete process.env.NVIDIA_API_KEY;
  let groqCalls = 0;
  try {
    setGroqClientForTest({
      chat: {
        completions: {
          create: async () => {
            groqCalls++;
            return makeToolCompletion('extract_resume', VALID_RESUME_ANALYSIS);
          },
        },
      },
    });

    const result = await createAiChatCompletion({ messages: [{ role: 'user', content: 'hi' }] });
    assert.equal(result.provider, 'groq');
    assert.equal(groqCalls, 1);
  } finally {
    if (savedKey !== undefined) process.env.NVIDIA_API_KEY = savedKey;
  }
});

test('6c. NVIDIA 402 (credits exhausted) fails over to Groq', async () => {
  let nvidiaCalls = 0;
  setNvidiaClientForTest({
    chat: {
      completions: {
        create: async () => {
          nvidiaCalls++;
          throw makeHttpError(402, 'Payment required: credits exhausted');
        },
      },
    },
  });
  setGroqClientForTest({
    chat: {
      completions: {
        create: async () => makeToolCompletion('extract_resume', VALID_RESUME_ANALYSIS),
      },
    },
  });

  const result = await analyzeResume('Alex Rivera — Senior Software Engineer');
  assert.equal(result.personal.name, 'Alex Rivera');
  assert.equal(result.professional.headline, 'Senior Software Engineer');
  assert.equal(nvidiaCalls, 1);
});

test('6d. NVIDIA 401 and Groq 413 both fail: AllAiProvidersFailedError lists both', async () => {
  setNvidiaClientForTest({
    chat: {
      completions: {
        create: async () => {
          throw makeHttpError(401, 'Invalid key nvapi-secret789');
        },
      },
    },
  });
  setGroqClientForTest({
    chat: {
      completions: {
        create: async () => {
          throw makeHttpError(413, 'Request too large for model on tokens per minute (TPM)');
        },
      },
    },
  });

  await assert.rejects(
    () => createAiChatCompletion({ messages: [{ role: 'user', content: 'hi' }] }),
    (err: unknown) => {
      assert.ok(err instanceof AllAiProvidersFailedError);
      assert.deepEqual(
        err.attempts.map((a) => [a.provider, a.status]),
        [
          ['nvidia', 401],
          ['groq', 413],
        ]
      );
      assert.doesNotMatch(err.message, /AI_TIMEOUT/);
      assert.doesNotMatch(err.message, /nvapi-secret789/);
      assert.equal(err.status, undefined);
      return true;
    }
  );
});

test('7. Timeout and rate-limit handling with bounded totalBudgetMs', async () => {
  setNvidiaClientForTest({
    chat: {
      completions: {
        create: async () => {
          const timeoutErr = new Error('Request timed out');
          timeoutErr.name = 'APITimeoutError';
          throw timeoutErr;
        },
      },
    },
  });

  setGroqClientForTest({
    chat: {
      completions: {
        create: async () => {
          throw makeHttpError(429, 'Rate limit exceeded');
        },
      },
    },
  });

  await assert.rejects(
    () =>
      createAiChatCompletion(
        { messages: [{ role: 'user', content: 'hi' }] },
        { timeoutMs: 5000, totalBudgetMs: 15000 }
      ),
    (err: unknown) => {
      assert.ok(err instanceof AllAiProvidersFailedError);
      assert.match(err.message, /^AI_TIMEOUT:/);
      assert.equal(err.attempts.length, 3);
      return true;
    }
  );
});

test('8. Copilot and Portfolio Designer reuse the same Groq failover', async () => {
  setNvidiaClientForTest({
    chat: {
      completions: {
        create: async () => {
          throw makeHttpError(503, 'NVIDIA overloaded');
        },
      },
    },
  });

  setGroqClientForTest({
    chat: {
      completions: {
        create: async (params) => {
          const tc = params.tool_choice;
          const toolName =
            typeof tc === 'object' && tc !== null && 'function' in tc
              ? tc.function.name
              : undefined;
          if (toolName === 'copilot_action') {
            return makeToolCompletion('copilot_action', {
              type: 'rewrite',
              target: 'professional.summary',
              suggested: 'Senior TypeScript engineer building resilient cloud APIs.',
              reason: 'Clearer executive summary.',
              factualChanges: false,
            });
          }
          return makeToolCompletion('design_portfolio', {
            candidateType: 'experienced',
            template: 'minimal',
            theme: { mode: 'light', accent: 'blue' },
            sections: [
              { id: 'hero', enabled: true, priority: 1 },
              { id: 'about', enabled: true, priority: 2 },
              { id: 'skills', enabled: true, priority: 3 },
              { id: 'experience', enabled: true, priority: 4 },
              { id: 'projects', enabled: true, priority: 5 },
              { id: 'education', enabled: true, priority: 6 },
              { id: 'certifications', enabled: false, priority: 7 },
              { id: 'contact', enabled: true, priority: 8 },
            ],
            featuredProjects: ['PortfolioForge'],
            layout: {
              hero: 'centered',
              skills: 'grouped',
              projects: 'grid',
              education: 'timeline',
            },
          });
        },
      },
    },
  });

  const copilotRes = await runCopilot(
    'rewrite',
    'professional.summary',
    'I build APIs.',
    'Make it concise',
    VALID_RESUME_ANALYSIS
  );
  assert.equal(copilotRes.type, 'rewrite');
  assert.equal(copilotRes.factualChanges, false);

  const designRes = await designPortfolio(VALID_RESUME_ANALYSIS, { template: 'minimal' });
  assert.equal(designRes.template, 'minimal');
  assert.equal(designRes.theme.mode, 'light');
});
