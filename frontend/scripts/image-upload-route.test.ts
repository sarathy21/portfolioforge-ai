import assert from 'node:assert/strict'
import Module from 'node:module'
import test from 'node:test'
import type { S3Client } from '@aws-sdk/client-s3'

// Replace the session lookup so the routes can run without Neon Auth. `currentUser = null` means signed out.
class UnauthorizedError extends Error {}
let currentUser: { id: string; email: string; name: null } | null = null
const authStub = {
  UnauthorizedError,
  requireAuthenticatedUser: async () => {
    if (!currentUser) throw new UnauthorizedError('Unauthorized: valid authenticated session required.')
    return currentUser
  },
}
const moduleWithLoad = Module as unknown as { _load: (request: string, ...rest: unknown[]) => unknown }
const originalLoad = moduleWithLoad._load
moduleWithLoad._load = function (request: string, ...rest: unknown[]) {
  if (request === '@/lib/auth') return authStub
  return originalLoad.call(this, request, ...rest)
}

const USER = '94ecee07-db92-433c-853f-0cb5d45e137f'
const ENV = { AWS_REGION: 'us-east-1', AWS_ACCESS_KEY_ID: 'test-key-id', AWS_SECRET_ACCESS_KEY: 'test-secret-value', AWS_S3_BUCKET: 'test-bucket' }
const PNG = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0, 0, 0, 0])
const JPEG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0])
const WEBP = Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])

// Records what the routes send to S3 and answers from memory, so no test touches AWS.
type Sent = { name: string; input: { Bucket: string; Key: string; Body?: Buffer; ContentType?: string; ACL?: string } }
const sent: Sent[] = []
const stored = new Map<string, Buffer>()
let s3Error: Error | null = null
const fakeS3 = {
  send: async (command: { constructor: { name: string }; input: Sent['input'] }) => {
    sent.push({ name: command.constructor.name, input: command.input })
    if (s3Error) throw s3Error
    if (command.constructor.name === 'PutObjectCommand') return void stored.set(command.input.Key, command.input.Body!)
    const body = stored.get(command.input.Key)
    if (!body) throw Object.assign(new Error('The specified key does not exist.'), { name: 'NoSuchKey' })
    return { ContentLength: body.length, Body: { transformToWebStream: () => new Blob([new Uint8Array(body)]).stream() } }
  },
} as unknown as S3Client

async function setup(user: string | null = USER, env: Record<string, string> = ENV) {
  for (const k of Object.keys(ENV)) delete process.env[k]
  Object.assign(process.env, env)
  currentUser = user ? { id: user, email: 'owner@example.com', name: null } : null
  sent.length = 0
  s3Error = null
  const { _setTestS3Client } = await import('../src/lib/server/services/s3.service')
  _setTestS3Client(fakeS3)
}

async function upload(bytes: Uint8Array | null, name = 'photo.png', type = 'image/png', headers: Record<string, string> = {}) {
  const { POST } = await import('../src/app/api/uploads/image/route')
  const { NextRequest } = await import('next/server')
  const body = new FormData()
  if (bytes) body.append('file', new File([bytes as BlobPart], name, { type }))
  const res = await POST(new NextRequest('http://localhost/api/uploads/image', { method: 'POST', body, headers }))
  return { status: res.status, json: (await res.json()) as { url?: string; error?: string } }
}

// The real error text AWS returned in development; none of it may reach the browser.
const ACCESS_DENIED =
  'User: arn:aws:iam::654654315789:user/portfolioforge-local-dev is not authorized to perform: s3:PutObject on resource: "arn:aws:s3:::test-bucket/portfolio-images/x.jpg"'

async function quiet<T>(fn: () => Promise<T>): Promise<{ result: T; logged: string }> {
  const original = console.error
  let logged = ''
  console.error = (...args: unknown[]) => void (logged += args.map(String).join(' '))
  try {
    return { result: await fn(), logged }
  } finally {
    console.error = original
  }
}

test('upload: JPEG, PNG and WebP are stored under the allowed prefix with a random name, and the path is returned', async () => {
  await setup()
  for (const [bytes, ext, type] of [[PNG, 'png', 'image/png'], [JPEG, 'jpg', 'image/jpeg'], [WEBP, 'webp', 'image/webp']] as const) {
    sent.length = 0
    const { status, json } = await upload(bytes, '../../My Holiday Photo.exe', 'image/png')
    assert.equal(status, 201)
    assert.match(json.url!, new RegExp(`^/api/images/${USER}/[0-9a-f-]{36}\\.${ext}$`))
    const put = sent[0]
    assert.equal(put.name, 'PutObjectCommand')
    assert.equal(put.input.Bucket, 'test-bucket')
    // The IAM user may only write resumes/*; the key never contains the uploaded file name.
    assert.equal(put.input.Key, json.url!.replace('/api/images/', 'resumes/').replace(`${USER}/`, `${USER}/images/`))
    assert.doesNotMatch(put.input.Key, /Holiday|exe|\.\./)
    assert.equal(put.input.ContentType, type)
    assert.equal(put.input.ACL, undefined, 'no ACL: the bucket is private and may have ACLs disabled')
    assert.deepEqual(new Uint8Array(put.input.Body!), bytes)
    const { IMAGE_PATH_RE } = await import('../src/lib/image-upload')
    assert.match(json.url!, IMAGE_PATH_RE, 'the returned path is one the portfolio schema accepts')
  }
})

test('upload: signed out → 401, and nothing is sent to S3', async () => {
  await setup(null)
  const { status, json } = await upload(PNG)
  assert.equal(status, 401)
  assert.match(json.error!, /sign in/i)
  assert.equal(sent.length, 0)
})

test('upload: missing S3 configuration → 503 with a clear message', async () => {
  await setup(USER, { AWS_REGION: 'us-east-1' })
  const { status, json } = await upload(PNG)
  assert.equal(status, 503)
  assert.equal(json.error, "Image uploads aren't configured on this server.")
  assert.equal(sent.length, 0)
})

test('upload: wrong type and spoofed extension → 415; empty or missing file → 400', async () => {
  await setup()
  const text = new TextEncoder().encode('just some text, renamed to look like an image')
  for (const [bytes, name, type] of [
    [text, 'notes.png', 'image/png'], // .txt renamed to .png, browser says image/png
    [new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>'), 'x.svg', 'image/svg+xml'],
    [new TextEncoder().encode('GIF89a........'), 'x.gif', 'image/gif'],
  ] as const) {
    const { status, json } = await upload(bytes, name, type)
    assert.equal(status, 415, name)
    assert.equal(json.error, 'Only JPEG, PNG and WebP images are allowed.')
  }
  assert.equal((await upload(new Uint8Array(0))).status, 400)
  assert.equal((await upload(null)).status, 400)
  assert.equal(sent.length, 0)
})

test('upload: over 4 MB → 413, by the bytes and by the Content-Length header; exactly 4 MB is accepted', async () => {
  await setup()
  const { MAX_IMAGE_BYTES } = await import('../src/lib/image-upload')
  const big = new Uint8Array(MAX_IMAGE_BYTES + 1)
  big.set(JPEG)
  const byBytes = await upload(big, 'big.jpg', 'image/jpeg')
  assert.equal(byBytes.status, 413)
  assert.match(byBytes.json.error!, /larger than 4 MB/)
  assert.equal((await upload(PNG, 'p.png', 'image/png', { 'content-length': String(6 * 1024 * 1024) })).status, 413)
  assert.equal(sent.length, 0)

  const atLimit = new Uint8Array(MAX_IMAGE_BYTES)
  atLimit.set(JPEG)
  assert.equal((await upload(atLimit, 'ok.jpg', 'image/jpeg')).status, 201)
})

test('upload: S3 rejects → 502 with a safe message; the AWS error is logged, not returned', async () => {
  await setup()
  s3Error = Object.assign(new Error(ACCESS_DENIED), { name: 'AccessDenied' })
  const { result, logged } = await quiet(() => upload(PNG))
  assert.equal(result.status, 502)
  assert.equal(result.json.error, 'The image storage rejected the upload. Please try again later.')
  assert.doesNotMatch(JSON.stringify(result.json), /arn:|iam|portfolioforge-local-dev|test-bucket|AccessDenied|test-secret/)
  assert.match(logged, /AccessDenied|not authorized/, 'full error is logged on the server')
})

test('upload: more than 30 an hour per user → 429; another user is not affected', async () => {
  const heavy = '11111111-1111-4111-8111-111111111111'
  await setup(heavy)
  for (let i = 0; i < 30; i++) assert.equal((await upload(PNG)).status, 201, `upload ${i + 1}`)
  const blocked = await upload(PNG)
  assert.equal(blocked.status, 429)
  assert.match(blocked.json.error!, /try again in an hour/)
  await setup('22222222-2222-4222-8222-222222222222')
  assert.equal((await upload(PNG)).status, 201)
})

test('image route: serves an uploaded image to a signed-out visitor; everything else is 404', async () => {
  await setup('33333333-3333-4333-8333-333333333333')
  const { json } = await upload(PNG)
  const [, , , owner, file] = json.url!.split('/')

  await setup(null) // signed out, like a visitor on /p/[slug]
  const { GET } = await import('../src/app/api/images/[userId]/[file]/route')
  const { NextRequest } = await import('next/server')
  const get = (userId: string, name: string) => GET(new NextRequest(`http://localhost/api/images/${userId}/${name}`), { params: Promise.resolve({ userId, file: name }) })

  const ok = await get(owner, file)
  assert.equal(ok.status, 200)
  assert.equal(ok.headers.get('content-type'), 'image/png')
  assert.equal(ok.headers.get('x-content-type-options'), 'nosniff')
  assert.match(ok.headers.get('cache-control')!, /public.*immutable/)
  assert.deepEqual(new Uint8Array(await ok.arrayBuffer()), PNG)
  assert.equal(sent[0].input.Key, `resumes/${owner}/images/${file}`)

  // Resume PDFs and anything outside resumes/<uuid>/images/ can never be requested from S3.
  sent.length = 0
  for (const [u, f] of [
    [owner, 'resume.pdf'],
    [owner, `${file.slice(0, 36)}.pdf`],
    [owner, `../${file}`],
    [owner, `..%2F${file}`],
    ['not-a-uuid', file],
    ['..', file],
    [owner, file.toUpperCase()],
  ]) {
    assert.equal((await get(u, f)).status, 404, `${u}/${f}`)
  }
  assert.equal(sent.length, 0, 'invalid paths never reach S3')

  // A valid-looking name that was never uploaded, and a storage failure, are also plain 404s.
  assert.equal((await get(owner, '44444444-4444-4444-8444-444444444444.png')).status, 404)
  s3Error = Object.assign(new Error(ACCESS_DENIED), { name: 'AccessDenied' })
  const { result } = await quiet(() => get(owner, file))
  assert.equal(result.status, 404)
  assert.doesNotMatch(await result.text(), /arn:|iam|AccessDenied/)
})
