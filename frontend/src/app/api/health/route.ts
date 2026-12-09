import { NextResponse } from 'next/server';
import { isAuthConfigured } from '@/lib/auth';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'portfolioforge-api',
    auth: isAuthConfigured() ? 'clerk' : 'unconfigured',
    database: process.env.DATABASE_URL ? 'neon-postgresql' : 'unconfigured',
    runtime: 'vercel-nextjs',
  });
}
