import assert from 'node:assert/strict';
import test from 'node:test';
import { createLoginSubmitGuard, formatSignInError } from '../src/lib/login-guard';

test('1. Single click sends exactly one login request', async () => {
  const guard = createLoginSubmitGuard();
  let calls = 0;

  const outcome = await guard.run(async () => {
    calls++;
    return { ok: true };
  });

  assert.equal(outcome.skipped, false);
  assert.equal(calls, 1);
  assert.equal(guard.isInFlight(), false);
});

test('2. Ten rapid concurrent clicks still send only one login request', async () => {
  const guard = createLoginSubmitGuard();
  let calls = 0;

  const pendingClicks = Array.from({ length: 10 }, () =>
    guard.run(async () => {
      calls++;
      await new Promise((r) => setTimeout(r, 40));
      return { ok: true };
    })
  );

  const results = await Promise.all(pendingClicks);
  assert.equal(calls, 1);
  assert.equal(results.filter((r) => !r.skipped).length, 1);
  assert.equal(results.filter((r) => r.skipped).length, 9);
  assert.equal(guard.isInFlight(), false);
});

test('3. Failed login releases lock so user can retry', async () => {
  const guard = createLoginSubmitGuard();
  let calls = 0;

  await assert.rejects(() =>
    guard.run(async () => {
      calls++;
      throw { status: 401, message: 'Invalid email or password' };
    })
  );

  assert.equal(guard.isInFlight(), false);

  const retry = await guard.run(async () => {
    calls++;
    return { ok: true };
  });

  assert.equal(retry.skipped, false);
  assert.equal(calls, 2);
});

test('4. HTTP 401, 429, 500, 503 and network errors return clear messages', () => {
  assert.match(formatSignInError({ status: 401 }), /Invalid email or password/i);
  assert.match(formatSignInError({ status: 429 }), /Too many sign-in attempts/i);
  assert.match(formatSignInError({ status: 500 }), /Server error/i);
  assert.match(formatSignInError({ status: 503 }), /temporarily unavailable/i);
  assert.match(formatSignInError({ message: 'Failed to fetch' }), /Network error/i);
});
