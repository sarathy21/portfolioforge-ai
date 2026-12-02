import { NextRequest, NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { authErrorResponse } from '@/lib/server/api-auth';
import { getProfile, updateProfile } from '@/lib/server/services/store.service';

export async function GET() {
  try {
    const user = await requireAuthenticatedUser();
    const profile = await getProfile(user.id, { email: user.email, name: user.name });
    return NextResponse.json({ profile });
  } catch (error) {
    return authErrorResponse(error, 'Failed to load profile');
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await requireAuthenticatedUser();
    const body = await req.json().catch(() => ({}));
    const { full_name, username } = body || {};

    // Note: email is managed by Neon Auth; do not allow arbitrary email spoofing here
    const updated = await updateProfile(user.id, {
      ...(typeof full_name === 'string' && full_name.trim() ? { full_name: full_name.trim() } : {}),
      ...(typeof username === 'string' && username.trim() ? { username: username.trim() } : {}),
      email: user.email,
    });
    return NextResponse.json({ profile: updated });
  } catch (error) {
    return authErrorResponse(error, 'Failed to update profile');
  }
}
