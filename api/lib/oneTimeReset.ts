import { env } from 'cloudflare:workers'
import { ensureTables } from './outreach'

// TEMPORARY: sets one admin's password once, because nobody has database access right now.
// Only the PBKDF2 hash of a long random password is here. Runs a single time; remove after use.
const KEY = 'admin-reset-2026-12-26'
const EMAIL = 'denis@lwkstudio.com'
const HASH = 'pbkdf2-sha256$100000$zUYVRSQdsziww-oF3AoXEA$ARRKf3gfiA6U-2246xBpM1D9CFdjmhWtFksd-N1gQoY'

export const oneTimeReset = async (email: string) => {
  if (email !== EMAIL) return
  await ensureTables()
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO admins (id, email, name, person, password_hash, session_version, created_at)
       SELECT ?1, ?2, 'Denis Řezníček', 'denis', ?3, 1, ?4 WHERE NOT EXISTS (SELECT 1 FROM outreach_meta WHERE key = ?5)
       ON CONFLICT(email) DO UPDATE SET password_hash = excluded.password_hash, session_version = admins.session_version + 1`,
    ).bind(crypto.randomUUID(), EMAIL, HASH, Date.now(), KEY),
    env.DB.prepare('INSERT OR IGNORE INTO outreach_meta (key, value) VALUES (?1, ?2)').bind(KEY, new Date().toISOString()),
  ])
}
