import { env } from 'cloudflare:workers'
import { drizzle } from 'drizzle-orm/d1'
import * as schema from '../../drizzle/schema'

// One drizzle instance per isolate over the D1 binding (no I/O happens here).
export const db = drizzle(env.DB, { schema })
export { schema }

/** True when a D1 error is a UNIQUE constraint violation (drizzle wraps the D1 error in `cause`). */
export const isUniqueViolation = (err: unknown): boolean => {
  const texts: string[] = []
  let e: unknown = err
  for (let i = 0; e && i < 4; i++) {
    texts.push(String((e as Error).message ?? e))
    e = (e as { cause?: unknown }).cause
  }
  return texts.some((t) => t.includes('UNIQUE constraint failed'))
}
