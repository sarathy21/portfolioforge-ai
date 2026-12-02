export interface SignInResult {
  error?: {
    status?: number;
    message?: string;
    code?: string;
  } | null;
}

export function formatSignInError(err: unknown): string {
  if (!err || typeof err !== 'object') {
    return 'Unable to sign in. Please try again.';
  }

  const e = err as { status?: unknown; message?: unknown; code?: unknown };
  const status = typeof e.status === 'number' ? e.status : undefined;
  const message = typeof e.message === 'string' ? e.message : '';

  if (status === 401 || message.toLowerCase().includes('invalid email or password')) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (status === 429 || message.toLowerCase().includes('rate limit')) {
    return 'Too many sign-in attempts. Please wait a moment and try again.';
  }
  if (status === 503 || message.toLowerCase().includes('unavailable')) {
    return 'Authentication service is temporarily unavailable. Please try again shortly.';
  }
  if (status && status >= 500) {
    return 'Server error during sign-in. Please try again in a moment.';
  }
  if (message.toLowerCase().includes('fetch') || message.toLowerCase().includes('network')) {
    return 'Network error while signing in. Please check your connection and try again.';
  }

  return message || 'Unable to sign in. Please try again.';
}

/**
 * Creates a synchronous single-flight guard for login form submissions so
 * rapid clicks or duplicate form submit events never fire concurrent requests.
 */
export function createLoginSubmitGuard() {
  let inFlight = false;

  return {
    isInFlight: () => inFlight,
    async run<T>(fn: () => Promise<T>): Promise<{ skipped: true } | { skipped: false; result: T }> {
      if (inFlight) {
        return { skipped: true };
      }
      inFlight = true;
      try {
        const result = await fn();
        return { skipped: false, result };
      } finally {
        inFlight = false;
      }
    },
  };
}
