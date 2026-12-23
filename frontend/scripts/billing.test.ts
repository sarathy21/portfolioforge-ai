import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grantsAccess, isTemplateLocked } from '../src/lib/server/billing';

const now = new Date('2026-12-23T00:00:00Z');
const sub = (status: string, cancel = false, next: string | null = '2027-01-01T00:00:00Z') => ({
  status,
  cancel_at_period_end: cancel,
  next_billing_date: next,
});

test('access follows the subscription status', () => {
  for (const s of ['active', 'past_due']) assert.equal(grantsAccess(sub(s), now), true, s);
  for (const s of ['pending', 'on_hold', 'paused', 'failed', 'expired', 'cancelled']) assert.equal(grantsAccess(sub(s), now), false, s);
});

test('cancel at period end keeps access until that date only', () => {
  assert.equal(grantsAccess(sub('cancelled', true), now), true);
  assert.equal(grantsAccess(sub('cancelled', true, '2026-12-01T00:00:00Z'), now), false);
  assert.equal(grantsAccess(sub('cancelled', true, null), now), false);
});

test('nothing is locked until Dodo is configured', async () => {
  delete process.env.DODO_PAYMENTS_API_KEY;
  assert.equal(await isTemplateLocked('u', 'prestige'), false);
});

test('webhook rejects a bad signature', async () => {
  Object.assign(process.env, {
    DODO_PAYMENTS_API_KEY: 'dodo_test_x',
    DODO_PAYMENTS_WEBHOOK_KEY: 'whsec_dGVzdHRlc3R0ZXN0dGVzdA==',
    DODO_PAYMENTS_PRODUCT_ID: 'pdt_x',
  });
  const { NextRequest } = await import('next/server');
  const { POST } = await import('../src/app/api/webhooks/dodo/route');
  const headers = { 'webhook-id': 'msg_1', 'webhook-signature': 'v1,bad', 'webhook-timestamp': String(Math.floor(Date.now() / 1000)) };
  const res = await POST(new NextRequest('http://localhost/api/webhooks/dodo', { method: 'POST', body: '{"type":"subscription.active"}', headers }));
  assert.equal(res.status, 401);
});

test('a portfolio keeps the premium template it was grandfathered with', async () => {
  // Returns before any database lookup.
  assert.equal(await isTemplateLocked('u', 'nebula', 'nebula'), false);
});
