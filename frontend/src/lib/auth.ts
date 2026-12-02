import { createNeonAuth } from '@neondatabase/auth/next/server';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string | null;
}

export class UnauthorizedError extends Error {
  status = 401;
  constructor(message = 'Authentication required') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

type NeonAuthInstance = ReturnType<typeof createNeonAuth>;
let authInstance: NeonAuthInstance | null = null;

export function isNeonAuthConfigured(): boolean {
  const baseUrl = process.env.NEON_AUTH_BASE_URL;
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;
  return Boolean(baseUrl && secret && secret.length >= 32);
}

export function getNeonAuth(): NeonAuthInstance {
  if (!authInstance) {
    const baseUrl = process.env.NEON_AUTH_BASE_URL;
    const secret = process.env.NEON_AUTH_COOKIE_SECRET;
    if (!baseUrl || !secret || secret.length < 32) {
      throw new Error(
        'Neon Auth is not configured (NEON_AUTH_BASE_URL and 32+ char NEON_AUTH_COOKIE_SECRET are required).'
      );
    }
    authInstance = createNeonAuth({
      baseUrl,
      cookies: {
        secret,
        sessionDataTtl: 300,
      },
    });
  }
  return authInstance;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  if (!isNeonAuthConfigured()) {
    return null;
  }

  try {
    const auth = getNeonAuth();
    const { data: session } = await auth.getSession();
    const user = session?.user;
    if (!user?.id || !user?.email) {
      return null;
    }
    return {
      id: user.id,
      email: user.email,
      name: user.name ?? null,
    };
  } catch {
    return null;
  }
}

export async function requireAuthenticatedUser(): Promise<AuthenticatedUser> {
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new UnauthorizedError('Unauthorized: valid authenticated session required.');
  }
  return user;
}
