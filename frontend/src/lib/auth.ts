import { auth, currentUser } from '@clerk/nextjs/server';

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

export function isAuthConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || process.env.CLERK_SECRET_KEY);
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  let userId: string | null;
  try {
    ({ userId } = await auth());
  } catch {
    return null;
  }
  if (!userId) return null;
  // Not caught: a Clerk outage must surface as a server error, not as "you are signed out".
  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  if (!user || !email) return null;
  return { id: user.id, email, name: user.fullName ?? user.username ?? null };
}

export async function requireAuthenticatedUser(): Promise<AuthenticatedUser> {
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new UnauthorizedError('Unauthorized: valid authenticated session required.');
  }
  return user;
}
