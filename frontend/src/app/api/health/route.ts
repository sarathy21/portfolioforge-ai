import { NextResponse } from 'next/server';
import { isNeonAuthConfigured } from '@/lib/auth';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'portfolioforge-api',
    auth: isNeonAuthConfigured() ? 'neon-better-auth' : 'unconfigured',
    database: process.env.DATABASE_URL ? 'neon-postgresql' : 'unconfigured',
    runtime: 'vercel-nextjs',
  });
}
