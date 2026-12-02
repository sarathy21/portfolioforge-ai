import { NextResponse } from 'next/server';
import { requireAuthenticatedUser } from '@/lib/auth';
import { authErrorResponse } from '@/lib/server/api-auth';
import { listPortfolios } from '@/lib/server/services/store.service';

export async function GET() {
  try {
    const user = await requireAuthenticatedUser();
    const portfolios = await listPortfolios(user.id);
    return NextResponse.json({ portfolios });
  } catch (error) {
    return authErrorResponse(error, 'Failed to list portfolios');
  }
}
