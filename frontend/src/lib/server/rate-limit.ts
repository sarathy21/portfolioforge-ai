// shortcut: counts live in this server instance's memory, so each Vercel instance has its own count and a
// cold start resets it. Move to a database or Redis counter when abuse is seen or limits must be exact.
const hits = new Map<string, number[]>()

/** Sliding window. Returns true and records the hit when `key` is still under `max` hits per `windowMs`. */
export function rateLimit(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  const allowed = recent.length < max
  if (allowed) recent.push(now)
  hits.set(key, recent)
  // Keep the map from growing without bound.
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k)
  return allowed
}

export const HOUR_MS = 60 * 60 * 1000
