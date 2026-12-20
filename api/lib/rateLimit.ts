import { env } from 'cloudflare:workers'
import type { Context, MiddlewareHandler } from 'hono'

// Fixed-window rate limiter stored in D1 (table rate_limits), so the count is shared by
// every Worker isolate and location. One atomic upsert per request. If D1 is unavailable
// it falls back to a per-isolate in-memory window (weaker, but never blocks the site).

export const getClientIp = (c: Context): string =>
  c.req.header('cf-connecting-ip')?.trim() || 'local'

const memory = new Map<string, { count: number; resetAt: number }>()

/** Count one hit for `key`; returns the count in the current window and when it resets. */
export const hit = async (key: string, windowMs: number): Promise<{ count: number; resetAt: number }> => {
  const now = Date.now()
  try {
    const row = await env.DB.prepare(
      `INSERT INTO rate_limits (key, count, reset_at) VALUES (?1, 1, ?2)
       ON CONFLICT(key) DO UPDATE SET
         count = CASE WHEN reset_at <= ?3 THEN 1 ELSE count + 1 END,
         reset_at = CASE WHEN reset_at <= ?3 THEN ?2 ELSE reset_at END
       RETURNING count, reset_at`,
    ).bind(key, now + windowMs, now).first<{ count: number; reset_at: number }>()
    if (row) {
      // now and then, drop expired windows so the table stays small
      if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM rate_limits WHERE reset_at < ?1').bind(now).run().catch(() => {})
      return { count: row.count, resetAt: row.reset_at }
    }
  } catch (err) {
    console.error('Rate limit store failed, using memory:', err instanceof Error ? err.message : err)
  }
  let b = memory.get(key)
  if (!b || b.resetAt <= now) {
    b = { count: 0, resetAt: now + windowMs }
    memory.set(key, b)
  }
  b.count++
  return { count: b.count, resetAt: b.resetAt }
}

interface RateLimitOptions {
  /** Bucket name, e.g. "login". */
  name: string
  windowMs: number
  max: number
  message: string
}

export const rateLimit = ({ name, windowMs, max, message }: RateLimitOptions): MiddlewareHandler => async (c, next) => {
  const { count, resetAt } = await hit(`${name}:${getClientIp(c)}`, windowMs)
  const now = Date.now()
  c.header('RateLimit-Limit', String(max))
  c.header('RateLimit-Remaining', String(Math.max(0, max - count)))
  c.header('RateLimit-Reset', String(Math.ceil((resetAt - now) / 1000)))
  if (count > max) {
    c.header('Retry-After', String(Math.ceil((resetAt - now) / 1000)))
    return c.json({ success: false, error: message, message }, 429)
  }
  await next()
}
