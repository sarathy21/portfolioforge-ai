import { NextResponse } from 'next/server';
import { UnauthorizedError } from '@/lib/auth';

export class BadRequestError extends Error {
  status = 400;
  constructor(message = 'Invalid request') {
    super(message);
    this.name = 'BadRequestError';
  }
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function assertValidUuid(value: string, label = 'ID'): string {
  if (!value || !UUID_REGEX.test(value)) {
    throw new BadRequestError(`Invalid ${label} format.`);
  }
  return value;
}

export function authErrorResponse(error: unknown, fallbackMessage = 'Internal server error') {
  if (error instanceof UnauthorizedError) {
    return NextResponse.json({ error: 'UNAUTHORIZED', message: error.message }, { status: 401 });
  }
  if (error instanceof BadRequestError) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  const message = error instanceof Error ? error.message : fallbackMessage;
  return NextResponse.json({ error: message || fallbackMessage }, { status: 500 });
}
