import { NextRequest, NextResponse } from 'next/server';
import { getNeonAuth, isNeonAuthConfigured } from '@/lib/auth';

export async function middleware(request: NextRequest) {
  if (!isNeonAuthConfigured()) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  const authMiddleware = getNeonAuth().middleware({ loginUrl: '/login' });
  return authMiddleware(request);
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
