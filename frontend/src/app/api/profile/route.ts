import { NextRequest, NextResponse } from 'next/server';
import { getProfile, updateProfile } from '@/lib/server/services/store.service';

export async function GET() {
  const profile = await getProfile();
  return NextResponse.json({ profile });
}

export async function PUT(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { full_name, email, username } = body || {};
  const updated = await updateProfile({
    ...(typeof full_name === 'string' && full_name.trim() ? { full_name: full_name.trim() } : {}),
    ...(typeof email === 'string' && email.trim() ? { email: email.trim() } : {}),
    ...(typeof username === 'string' && username.trim() ? { username: username.trim() } : {}),
  });
  return NextResponse.json({ profile: updated });
}
