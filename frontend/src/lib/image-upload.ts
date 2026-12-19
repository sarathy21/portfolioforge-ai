// Image upload rules, shared by the upload route, the image route, the editor field and the tests. Pure, no I/O.

// 4 MB: Vercel rejects request bodies over 4.5 MB before the route runs (same limit as resume uploads).
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024
export const MAX_IMAGE_LABEL = '4 MB'
export const IMAGE_TYPES = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' } as const
export type ImageKind = keyof typeof IMAGE_TYPES
export const IMAGE_ACCEPT = Object.values(IMAGE_TYPES).join(',')
export const IMAGE_EXT: Record<ImageKind, 'jpg' | 'png' | 'webp'> = { jpeg: 'jpg', png: 'png', webp: 'webp' }

const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
// Owner segment is the auth provider's user id: a Clerk "user_..." id, or a UUID on older uploads. No dots or slashes.
const OWNER = `(?:user_[A-Za-z0-9]{8,60}|${UUID})`
/** File name the upload route generates: a random id and a known extension. */
export const IMAGE_FILE_RE = new RegExp(`^${UUID}\\.(jpg|png|webp)$`)
export const IMAGE_OWNER_RE = new RegExp(`^${OWNER}$`)
/** The only image address a portfolio may store: an upload served by this app. Works on every domain. */
export const IMAGE_PATH_RE = new RegExp(`^/api/images/${OWNER}/${UUID}\\.(jpg|png|webp)$`)

export const TOO_LARGE = `The image is larger than ${MAX_IMAGE_LABEL}. Choose a smaller file.`
export const WRONG_TYPE = 'Only JPEG, PNG and WebP images are allowed.'

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) => signature.every((b, i) => bytes[offset + i] === b)

/** The real image type, read from the file's first bytes. The name and the browser's MIME type are not trusted. */
export function sniffImageType(bytes: Uint8Array): ImageKind | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'jpeg'
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png'
  // RIFF....WEBP
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return 'webp'
  return null
}

export type ImageCheck = { ok: true; kind: ImageKind; contentType: string } | { ok: false; error: string; status: 400 | 413 | 415 }

export function validateImage(bytes: Uint8Array): ImageCheck {
  if (bytes.length === 0) return { ok: false, error: 'The file is empty.', status: 400 }
  if (bytes.length > MAX_IMAGE_BYTES) return { ok: false, error: TOO_LARGE, status: 413 }
  const kind = sniffImageType(bytes)
  if (!kind) return { ok: false, error: WRONG_TYPE, status: 415 }
  return { ok: true, kind, contentType: IMAGE_TYPES[kind] }
}
