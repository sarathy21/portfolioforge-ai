import OpenAI from 'openai';

export const DEFAULT_NVIDIA_MODEL = 'nvidia/nemotron-3.5-lightning-30b-a3b';
export const FALLBACK_NVIDIA_MODEL = 'nvidia/nemotron-3.5-super-vl-120b-a12b';

let openaiInstance: OpenAI | null = null;

export function setNvidiaClientForTest(client: any): void {
  openaiInstance = client;
}

export function getNvidiaClient(): OpenAI {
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

function isTransientAiError(err: any): boolean {
  const status = err?.status;
  const msg = String(err?.message || '').toLowerCase();
  return (
    status === 429 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    msg.includes('503') ||
    msg.includes('overloaded') ||
    msg.includes('timed out') ||
    msg.includes('timeout')
  );
}

export async function createNvidiaChatCompletion(
  params: Omit<OpenAI.Chat.Completions.ChatCompletionCreateParamsNonStreaming, 'model'>,
  timeoutMs = 22000,
  maxAttempts = 2
): Promise<OpenAI.Chat.Completions.ChatCompletion> {
  const client = getNvidiaClient();
  const primaryModel = process.env.NVIDIA_MODEL || DEFAULT_NVIDIA_MODEL;
  const candidateModels =
    primaryModel === FALLBACK_NVIDIA_MODEL
      ? [primaryModel]
      : [primaryModel, FALLBACK_NVIDIA_MODEL];
  const modelsToTry = candidateModels.slice(0, Math.max(1, maxAttempts));

  let lastError: any;
  for (let i = 0; i < modelsToTry.length; i++) {
    const model = modelsToTry[i];
    try {
      return await client.chat.completions.create(
        { ...params, model },
        { timeout: timeoutMs }
      );
    } catch (err: any) {
      lastError = err;
      if (!isTransientAiError(err) || i === modelsToTry.length - 1) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 800));
    }
  }
  throw lastError;
}
