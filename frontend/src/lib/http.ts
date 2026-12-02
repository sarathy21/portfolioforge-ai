export async function parseApiResponse<T = any>(res: Response): Promise<T> {
  const rawText = await res.text().catch(() => '');
  let parsed: any = null;

  if (rawText) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const status = res.status;
    let message =
      (parsed && (parsed.error || parsed.message)) ||
      '';

    if (!message) {
      if (status === 504 || rawText.includes('FUNCTION_INVOCATION_TIMEOUT')) {
        message = 'The server timed out while generating your portfolio (504). Please try again.';
      } else if (status === 502 || status === 503) {
        message = `The server or AI service is temporarily unavailable (${status}). Please try again.`;
      } else if (rawText) {
        const plain = rawText.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
        message = plain ? `Request failed (${status}): ${plain.slice(0, 180)}` : `Request failed with status ${status}`;
      } else {
        message = `Request failed with status ${status}`;
      }
    }

    console.error(`[API Error] status=${status} url=${res.url} message="${message}"`);
    throw new Error(message);
  }

  if (parsed === null) {
    console.error(`[API Error] status=${res.status} url=${res.url} invalid JSON response`);
    throw new Error('Server returned an unexpected non-JSON response.');
  }

  return parsed as T;
}
