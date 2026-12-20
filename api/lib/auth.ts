import { env } from 'cloudflare:workers'
import { eq } from 'drizzle-orm'
import type { Context, MiddlewareHandler } from 'hono'
import type { AdminUser } from '../../src/lib/contract'
import { db, schema } from './db'
import { hmacSign, hmacVerify, verifyPassword } from './crypto'

// Admin sessions are stateless signed tokens `<adminId>.<sessionVersion>.<expiresAtMs>.<hmac>`
// (HMAC-SHA256 keyed from SESSION_SECRET), sent as `Authorization: Bearer <token>`.
// Bumping admins.session_version signs that admin out everywhere; rotating SESSION_SECRET
// signs everybody out.

const SESSION_TTL_MS = 12 * 60 * 60 * 1000
const LABEL = 'admin-session:v2'
const DEV_SECRET = 'local-development-secret-do-not-use-in-production'

/** SESSION_SECRET, or a fixed one in local development. Null when missing in production. */
export const sessionSecret = (): string | null => {
  const s = env.SESSION_SECRET
  if (s && s.length >= 32) return s
  if (env.ENVIRONMENT === 'development') return DEV_SECRET
  return null
}

export const toAdminUser = (a: schema.Admin): AdminUser => ({ id: a.id, email: a.email, name: a.name, person: a.person })

// A fixed hash to compare against when the email is unknown, so timing does not reveal
// which emails are admins. (PBKDF2 of a random password.)
const DUMMY_HASH = 'pbkdf2-sha256$100000$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'

export const checkLogin = async (emailRaw: unknown, password: unknown) => {
  const email = typeof emailRaw === 'string' ? emailRaw.trim().toLowerCase() : ''
  if (!email || typeof password !== 'string' || !password) return null
  const admin = await db.query.admins.findFirst({ where: eq(schema.admins.email, email) })
  const ok = await verifyPassword(password, admin?.passwordHash ?? DUMMY_HASH)
  return ok && admin ? admin : null
}

export const issueSessionToken = async (admin: schema.Admin) => {
  const secret = sessionSecret()
  if (!secret) throw new Error('SESSION_SECRET is not configured')
  const expiresAt = Date.now() + SESSION_TTL_MS
  const payload = `${admin.id}.${admin.sessionVersion}.${expiresAt}`
  return { token: `${payload}.${await hmacSign(secret, LABEL, payload)}`, expiresAt }
}

/** The admin behind a request's bearer token, or null. */
export const adminFromRequest = async (c: Context): Promise<schema.Admin | null> => {
  const secret = sessionSecret()
  const header = c.req.header('authorization')
  if (!secret || !header?.startsWith('Bearer ')) return null
  const parts = header.slice(7).trim().split('.')
  if (parts.length !== 4) return null
  const [id, version, expiresAt, signature] = parts
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^\d+$/.test(version) || !/^\d+$/.test(expiresAt)) return null
  if (Number(expiresAt) <= Date.now()) return null
  if (!(await hmacVerify(secret, LABEL, `${id}.${version}.${expiresAt}`, signature))) return null
  const admin = await db.query.admins.findFirst({ where: eq(schema.admins.id, id) })
  if (!admin || admin.sessionVersion !== Number(version)) return null
  return admin
}

export type AdminVars = { Variables: { admin: schema.Admin } }

/** Requires an admin session; puts the admin on c.var.admin. */
export const requireAdmin: MiddlewareHandler<AdminVars> = async (c, next) => {
  const admin = await adminFromRequest(c)
  if (!admin) return c.json({ success: false, error: 'Unauthorized' }, 401)
  c.set('admin', admin)
  await next()
}
