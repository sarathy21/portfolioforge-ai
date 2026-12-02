import { NextResponse } from 'next/server';
import { listPortfolios } from '@/lib/server/services/store.service';

export async function GET() {
  const portfolios = await listPortfolios();
  return NextResponse.json({ portfolios });
}
