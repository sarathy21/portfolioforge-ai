import assert from 'node:assert/strict'
import test from 'node:test'
import { NextRequest } from 'next/server'
import { IMAGE_FILE_RE, IMAGE_OWNER_RE, IMAGE_PATH_RE } from '../src/lib/image-upload'

const CLERK_ID = 'user_3NDrzyZCJbfO6AbKr8dKGKnswg3'
const FILE = '11111111-1111-4111-8111-111111111111.png'

test('a Clerk user id is accepted in image paths; traversal is not', () => {
  assert.ok(IMAGE_OWNER_RE.test(CLERK_ID))
  assert.ok(IMAGE_PATH_RE.test(`/api/images/${CLERK_ID}/${FILE}`))
  assert.ok(IMAGE_FILE_RE.test(FILE))
  for (const bad of ['..', '../../resumes', 'a/b', 'user.json', '']) assert.ok(!IMAGE_OWNER_RE.test(bad), bad)
})

test('analytics: a bad portfolio id is rejected and one address is rate limited', async () => {
  const { POST } = await import('../src/app/api/analytics/events/route')
  const send = () =>
    POST(new NextRequest('http://localhost/api/analytics/events', {
      method: 'POST',
      headers: { 'x-forwarded-for': '203.0.113.9' },
      body: JSON.stringify({ portfolioId: 'nope', eventType: 'page_view', visitorId: 'v', sessionId: 's' }),
    }))
  assert.equal((await send()).status, 400)
  for (let i = 1; i < 120; i++) await send()
  assert.equal((await send()).status, 429)
})
