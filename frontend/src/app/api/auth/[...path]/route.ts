import { NextResponse } from 'next/server';
import { getNeonAuth, isNeonAuthConfigured } from '@/lib/auth';

type RouteContext = { params: Promise<{ path: string[] }> };

function unconfiguredResponse() {
  return NextResponse.json(
    { error: 'Authentication service is not configured.' },
    { status: 503 }
  );
}

export async function GET(req: Request, ctx: RouteContext) {
  if (!isNeonAuthConfigured()) return unconfiguredResponse();
  return getNeonAuth().handler().GET(req, ctx);
}

export async function POST(req: Request, ctx: RouteContext) {
  if (!isNeonAuthConfigured()) return unconfiguredResponse();
  return getNeonAuth().handler().POST(req, ctx);
}

export async function PUT(req: Request, ctx: RouteContext) {
  if (!isNeonAuthConfigured()) return unconfiguredResponse();
  return getNeonAuth().handler().PUT(req, ctx);
}

export async function DELETE(req: Request, ctx: RouteContext) {
  if (!isNeonAuthConfigured()) return unconfiguredResponse();
  return getNeonAuth().handler().DELETE(req, ctx);
}

export async function PATCH(req: Request, ctx: RouteContext) {
  if (!isNeonAuthConfigured()) return unconfiguredResponse();
  return getNeonAuth().handler().PATCH(req, ctx);
}
