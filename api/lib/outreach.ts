import { env } from 'cloudflare:workers'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { desc, eq } from 'drizzle-orm'
import { OUTREACH_STAGES, type OutreachBoard, type OutreachDetail, type OutreachLead, type OutreachStage } from '../../src/lib/contract'
import type { AdminVars } from './auth'
import { randomToken, sha256Hex } from './crypto'
import { db, schema } from './db'
import { rateLimit } from './rateLimit'

// The outreach engine (a separate private repository) pushes its state here every hour, so the
// admin can show who was contacted and who answered. The key is made in the admin, shown once
// and stored only as a SHA-256 hash. It can write this data and nothing else.

const TABLES = [
  'CREATE TABLE IF NOT EXISTS `outreach_leads` (`slug` text PRIMARY KEY NOT NULL, `summary` text NOT NULL, `detail` text NOT NULL, `sync_id` text NOT NULL)',
  'CREATE TABLE IF NOT EXISTS `outreach_runs` (`id` text PRIMARY KEY NOT NULL, `note` text NOT NULL, `created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL)',
  'CREATE INDEX IF NOT EXISTS `outreach_runs_created_idx` ON `outreach_runs` (`created_at`)',
  'CREATE TABLE IF NOT EXISTS `outreach_meta` (`key` text PRIMARY KEY NOT NULL, `value` text NOT NULL)',
]
let ready = false
/** Same statements as the migration: deploys from Git do not run migrations by themselves. */
const ensureTables = async () => {
  if (ready) return
  await env.DB.batch(TABLES.map((t) => env.DB.prepare(t)))
  ready = true
}

const META = 'INSERT INTO outreach_meta (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
const meta = async () => new Map((await db.select().from(schema.outreachMeta)).map((r) => [r.key, r.value]))

/* ---------- input ---------- */

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')
const when = (v: unknown) => (typeof v === 'string' && /^\d{4}-\d\d-\d\d/.test(v) && !Number.isNaN(Date.parse(v)) ? v.slice(0, 32) : null)
const list = (v: unknown, max: number): unknown[] => (Array.isArray(v) ? v.slice(-max) : [])
const obj = (v: unknown) => (v && typeof v === 'object' ? (v as Record<string, unknown>) : {})
const entries = (v: unknown, max: number, len: number) =>
  list(v, max).map(obj).flatMap((e) => {
    const at = when(e.at)
    return at ? [{ at, text: str(e.text, len) }] : []
  })

const parseLead = (raw: unknown): { summary: OutreachLead; detail: OutreachDetail } | null => {
  const l = obj(raw)
  const slug = str(l.slug, 80)
  const name = str(l.name, 200)
  if (!/^[a-z0-9-]+$/.test(slug) || !name || !OUTREACH_STAGES.includes(l.stage as OutreachStage)) return null
  const website = str(l.website, 500)
  const form = str(l.form, 500)
  return {
    summary: {
      slug, name, stage: l.stage as OutreachStage,
      trade: str(l.trade, 100), town: str(l.town, 100), email: str(l.email, 320), phone: str(l.phone, 40),
      website: /^https?:\/\//i.test(website) ? website : '',
      form: /^https?:\/\//i.test(form) ? form : '',
      touches: Math.max(0, Math.trunc(Number(l.touches)) || 0),
      sentAt: list(l.sentAt, 20).map(when).filter((d) => d !== null),
      repliedAt: when(l.repliedAt), next: when(l.next), score: Number(l.score) || 0,
    },
    detail: {
      problems: list(l.problems, 20).map((p) => str(p, 300)).filter(Boolean),
      lastEmail: str(l.lastEmail, 8000),
      replies: entries(l.replies, 20, 8000),
      history: entries(l.history, 50, 500),
    },
  }
}

/* ---------- routes ---------- */

const app = new Hono<AdminVars>()

app.post('/outreach/sync',
  rateLimit({ name: 'outreach-sync', windowMs: 15 * 60_000, max: 200, message: 'Too many requests' }),
  bodyLimit({ maxSize: 1_500_000, onError: (c) => c.json({ success: false, error: 'Too large' }, 413) }),
  async (c) => {
    await ensureTables()
    const header = c.req.header('authorization') ?? ''
    const hash = (await meta()).get('token_hash')
    // comparing hashes of a 256-bit random key, so timing reveals nothing useful
    if (!hash || !header.startsWith('Bearer ') || (await sha256Hex(header.slice(7).trim())) !== hash) {
      return c.json({ success: false, error: 'Unauthorized' }, 401)
    }
    const body = obj(await c.req.json().catch(() => null))
    const syncId = str(body.syncId, 64)
    if (!syncId || !Array.isArray(body.leads) || !body.leads.length || body.leads.length > 200) {
      return c.json({ success: false, error: 'syncId and 1 to 200 leads are required' }, 400)
    }
    const leads = body.leads.map(parseLead)
    const bad = leads.findIndex((l) => !l)
    if (bad >= 0) return c.json({ success: false, error: `Lead number ${bad + 1} is not valid` }, 400)

    const rows = leads.flatMap((l) => (l ? [env.DB.prepare(
      `INSERT INTO outreach_leads (slug, summary, detail, sync_id) VALUES (?1, ?2, ?3, ?4)
       ON CONFLICT(slug) DO UPDATE SET summary = excluded.summary, detail = excluded.detail, sync_id = excluded.sync_id`,
    ).bind(l.summary.slug, JSON.stringify(l.summary), JSON.stringify(l.detail), syncId)] : []))
    if (body.done === true) {
      rows.push(
        env.DB.prepare('DELETE FROM outreach_leads WHERE sync_id <> ?1').bind(syncId),
        env.DB.prepare(META).bind('last_sync', new Date().toISOString()),
        env.DB.prepare(META).bind('mailbox', str(body.mailbox, 320)),
      )
      const note = str(body.run, 500).trim()
      if (note) {
        rows.push(
          env.DB.prepare('INSERT INTO outreach_runs (id, note, created_at) VALUES (?1, ?2, ?3)').bind(crypto.randomUUID(), note, Date.now()),
          env.DB.prepare('DELETE FROM outreach_runs WHERE created_at < ?1').bind(Date.now() - 60 * 86_400_000),
        )
      }
    }
    await env.DB.batch(rows)
    return c.json({ success: true, data: { saved: leads.length } })
  })

app.get('/admin/outreach', async (c) => {
  await ensureTables()
  const [leads, runs, m] = await Promise.all([
    db.select({ summary: schema.outreachLeads.summary }).from(schema.outreachLeads),
    db.select().from(schema.outreachRuns).orderBy(desc(schema.outreachRuns.createdAt)).limit(48),
    meta(),
  ])
  const data: OutreachBoard = {
    leads: leads.map((l) => l.summary),
    runs: runs.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
    lastSync: m.get('last_sync') ?? null,
    tokenCreated: m.get('token_created') ?? null,
    mailbox: m.get('mailbox') ?? '',
  }
  return c.json({ success: true, data })
})

app.post('/admin/outreach/token', async (c) => {
  await ensureTables()
  const token = `lwko_${randomToken()}`
  await env.DB.batch([
    env.DB.prepare(META).bind('token_hash', await sha256Hex(token)),
    env.DB.prepare(META).bind('token_created', new Date().toISOString()),
  ])
  return c.json({ success: true, data: { token } })
})

app.get('/admin/outreach/:slug', async (c) => {
  await ensureTables()
  const row = await db.query.outreachLeads.findFirst({ where: eq(schema.outreachLeads.slug, c.req.param('slug')) })
  if (!row) return c.json({ success: false, error: 'Firma nenalezena.' }, 404)
  return c.json({ success: true, data: row.detail })
})

export default app
