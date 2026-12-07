// Image upload rules, shared by the upload route, the editor field and the tests. Pure, no I/O.

// 4 MB, not 5: Vercel rejects request bodies over 4.5 MB before the route runs (same limit as resume uploads).
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024
export const IMAGE_TYPES = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' } as const
export type ImageKind = keyof typeof IMAGE_TYPES
export const IMAGE_ACCEPT = Object.values(IMAGE_TYPES).join(',')

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) => signature.every((b, i) => bytes[offset + i] === b)

/** The real image type, read from the file's first bytes. The name and the browser's MIME type are not trusted. */
export function sniffImageType(bytes: Uint8Array): ImageKind | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'jpeg'
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png'
  // RIFF....WEBP
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return 'webp'
  return null
}

export type ImageCheck = { ok: true; kind: ImageKind; contentType: string } | { ok: false; error: string }

export function validateImage(bytes: Uint8Array): ImageCheck {
  if (bytes.length === 0) return { ok: false, error: 'The file is empty.' }
  if (bytes.length > MAX_IMAGE_BYTES) return { ok: false, error: 'The image is larger than 4 MB. Choose a smaller file.' }
  const kind = sniffImageType(bytes)
  if (!kind) return { ok: false, error: 'Only JPEG, PNG and WebP images are allowed.' }
  return { ok: true, kind, contentType: IMAGE_TYPES[kind] }
}
