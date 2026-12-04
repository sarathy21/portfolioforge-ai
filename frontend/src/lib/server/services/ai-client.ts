import OpenAI from 'openai';

export const DEFAULT_NVIDIA_MODEL = 'nvidia/nemotron-3.5-lightning-30b-a3b';
export const FALLBACK_NVIDIA_MODEL = 'nvidia/nemotron-3.5-super-vl-120b-a12b';
export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';
export const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';

export type AiProvider = 'nvidia' | 'groq';

export interface AiCompletionResult {
  completion: OpenAI.Chat.Completions.ChatCompletion;
  provider: AiProvider;
  model: string;
}

export interface AiCompletionOptions {
  /** Per-attempt request timeout in milliseconds (bounded by totalBudgetMs). */
  timeoutMs?: number;
  /** Maximum total wall-clock budget across all failover attempts (respecting Vercel 60s limit). */
  totalBudgetMs?: number;
  /** Maximum NVIDIA models to try before failing over to Groq (1 or 2). */
  maxNvidiaAttempts?: number;
  /** Whether to allow Groq failover after NVIDIA transient failures. */
  allowGroqFallback?: boolean;
}

interface ProviderAttemptFailure {
  provider: AiProvider;
  model: string;
  status?: number;
  reason: string;
}

export class AllAiProvidersFailedError extends Error {
  attempts: ProviderAttemptFailure[];
  status?: number;

  constructor(attempts: ProviderAttemptFailure[]) {
    const summary = attempts
      .map((a) => `${a.provider}/${a.model} (${a.status ?? 'error'}: ${a.reason})`)
      .join('; ');
    const hasTimeout = attempts.some((a) => {
      const r = a.reason.toLowerCase();
      return r.includes('timeout') || r.includes('timed out') || a.status === 504;
    });
    const allRateLimited = attempts.length > 0 && attempts.every((a) => a.status === 429);
    const prefix = hasTimeout ? 'AI_TIMEOUT: ' : '';
    super(`${prefix}All AI providers failed: ${summary}`);
    this.name = 'AllAiProvidersFailedError';
    this.attempts = attempts;
    if (allRateLimited) {
      this.status = 429;
    } else if (hasTimeout) {
      this.status = 504;
    }
  }
}

let nvidiaInstance: AiChatClient | null = null;
let groqInstance: AiChatClient | null = null;

export interface AiChatClient {
  chat: {
    completions: {
      create: (
        params: OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming,
        options?: { timeout?: number }
      ) => Promise<OpenAI.Chat.Completions.ChatCompletion>;
    };
  };
}

export function setNvidiaClientForTest(client: AiChatClient | null): void {
  nvidiaInstance = client;
}

export function setGroqClientForTest(client: AiChatClient | null): void {
  groqInstance = client;
}

export function resetAiClientsForTest(): void {
  nvidiaInstance = null;
  groqInstance = null;
}

export function getNvidiaClient(): AiChatClient {
  if (!nvidiaInstance) {
    if (!process.env.NVIDIA_API_KEY) {
      throw new Error('NVIDIA_API_KEY is missing');
    }
    nvidiaInstance = new OpenAI({
      apiKey: process.env.NVIDIA_API_KEY,
      baseURL: process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1',
    });
  }
  return nvidiaInstance;
}

export function getGroqClient(): AiChatClient {
  if (!groqInstance) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error('GROQ_API_KEY is missing');
    }
    groqInstance = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: GROQ_BASE_URL,
    });
  }
  return groqInstance;
}

export function isGroqConfigured(): boolean {
  return Boolean(groqInstance || process.env.GROQ_API_KEY);
}

interface ErrorLike {
  status?: unknown;
  name?: unknown;
  code?: unknown;
  message?: unknown;
  cause?: { code?: unknown };
}

function asErrorLike(err: unknown): ErrorLike {
  return typeof err === 'object' && err !== null ? (err as ErrorLike) : {};
}

/**
 * Returns true only for transient provider/transport failures, where retrying the same
 * provider's next model is worthwhile. Non-transient errors (400/401/402/403/404/413/422,
 * missing keys) skip the rest of that provider and move on to the next one.
 */
export function isTransientAiError(err: unknown): boolean {
  if (!err) return false;
  const e = asErrorLike(err);

  const status = typeof e.status === 'number' ? e.status : undefined;
  if ([400, 401, 402, 403, 404, 413, 422].includes(status ?? 0)) {
    return false;
  }

  if (
    status === 408 ||
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504
  ) {
    return true;
  }

  if (e.name === 'APITimeoutError' || e.name === 'APIConnectionTimeoutError') {
    return true;
  }

  const code = String(e.code || e.cause?.code || '').toUpperCase();
  if (
    code === 'ETIMEDOUT' ||
    code === 'ECONNABORTED' ||
    code === 'ECONNRESET' ||
    code === 'UND_ERR_CONNECT_TIMEOUT' ||
    code === 'UND_ERR_HEADERS_TIMEOUT'
  ) {
    return true;
  }

  const msg = String(e.message || '').toLowerCase();
  return (
    msg.includes('timed out') ||
    msg.includes('timeout') ||
    msg.includes('rate limit') ||
    msg.includes('overloaded') ||
    msg.includes('429') ||
    msg.includes('502') ||
    msg.includes('503') ||
    msg.includes('504')
  );
}

function sanitizeErrorReason(err: unknown): string {
  const e = asErrorLike(err);
  const raw = String(e.message || 'Unknown provider error');
  // Strip anything resembling an API key or bearer token just in case
  return raw
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/(gsk_|nvapi-)[A-Za-z0-9_-]+/g, '[REDACTED]')
    .slice(0, 180);
}

interface CandidateStep {
  provider: AiProvider;
  model: string;
}

function buildFailoverSequence(
  maxNvidiaAttempts: number,
  allowGroqFallback: boolean
): CandidateStep[] {
  const primaryNvidia = process.env.NVIDIA_MODEL || DEFAULT_NVIDIA_MODEL;
  const nvidiaModels =
    primaryNvidia === FALLBACK_NVIDIA_MODEL
      ? [primaryNvidia]
      : [primaryNvidia, FALLBACK_NVIDIA_MODEL];

  const steps: CandidateStep[] = nvidiaModels
    .slice(0, Math.max(1, maxNvidiaAttempts))
    .map((model) => ({ provider: 'nvidia' as const, model }));

  if (allowGroqFallback && isGroqConfigured()) {
    const groqModel = process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL;
    steps.push({ provider: 'groq' as const, model: groqModel });
  }

  return steps;
}

/**
 * Executes a chat completion with independent provider-level failover:
 * 1. NVIDIA primary model
 * 2. NVIDIA secondary model
 * 3. Groq backup model (https://api.groq.com/openai/v1)
 */
export async function createAiChatCompletion(
  params: Omit<OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming, 'model'>,
  options: AiCompletionOptions = {}
): Promise<AiCompletionResult> {
  const {
    timeoutMs = 15000,
    totalBudgetMs = 45000,
    maxNvidiaAttempts = 2,
    allowGroqFallback = true,
  } = options;

  const steps = buildFailoverSequence(maxNvidiaAttempts, allowGroqFallback);
  const startedAt = Date.now();
  const failures: ProviderAttemptFailure[] = [];
  // Providers that failed non-transiently (bad key, no credits, retired model, request too large):
  // their other models would fail the same way, so skip straight to the next provider.
  const deadProviders = new Set<AiProvider>();

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (deadProviders.has(step.provider)) continue;

    const elapsed = Date.now() - startedAt;
    const remainingBudget = totalBudgetMs - elapsed;

    if (remainingBudget <= 1000) {
      failures.push({
        provider: step.provider,
        model: step.model,
        status: 504,
        reason: 'Execution timeout budget exhausted before attempt',
      });
      break;
    }

    const attemptTimeout = Math.min(timeoutMs, remainingBudget);

    try {
      // Created inside try so a missing API key counts as this provider failing.
      const client = step.provider === 'nvidia' ? getNvidiaClient() : getGroqClient();
      const completion = await client.chat.completions.create(
        { ...params, model: step.model },
        { timeout: attemptTimeout }
      );
      console.log(`[AI] provider=${step.provider} model=${step.model} status=succeeded`);
      return {
        completion,
        provider: step.provider,
        model: step.model,
      };
    } catch (err: unknown) {
      const reason = sanitizeErrorReason(err);
      const e = asErrorLike(err);
      const status = typeof e.status === 'number' ? e.status : undefined;
      const transient = isTransientAiError(err);

      failures.push({
        provider: step.provider,
        model: step.model,
        status,
        reason,
      });

      if (!transient) {
        deadProviders.add(step.provider);
        console.error(
          `[AI] provider=${step.provider} model=${step.model} status=non_transient_error code=${status ?? 'none'} reason="${reason}" action=skip_provider`
        );
        continue;
      }

      console.warn(
        `[AI] provider=${step.provider} model=${step.model} status=transient_error code=${status ?? 'none'} reason="${reason}"`
      );

      if (i < steps.length - 1) {
        const delayMs = Math.min(350, Math.max(0, totalBudgetMs - (Date.now() - startedAt) - 1000));
        if (delayMs > 0) {
          await new Promise((r) => setTimeout(r, delayMs));
        }
      }
    }
  }

  throw new AllAiProvidersFailedError(failures);
}

/**
 * Backward-compatible wrapper returning only the ChatCompletion object.
 */
export async function createNvidiaChatCompletion(
  params: Omit<OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming, 'model'>,
  timeoutMs = 15000,
  maxAttempts = 2
): Promise<OpenAI.Chat.Completions.ChatCompletion> {
  const { completion } = await createAiChatCompletion(params, {
    timeoutMs,
    maxNvidiaAttempts: maxAttempts,
    allowGroqFallback: true,
  });
  return completion;
}
