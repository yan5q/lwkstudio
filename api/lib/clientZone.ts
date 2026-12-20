import { env } from 'cloudflare:workers'
import { Hono } from 'hono'
import type { Context } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { and, asc, desc, eq, gt, inArray, isNull, isNotNull, sql } from 'drizzle-orm'
import { db, isUniqueViolation, schema } from './db'
import { sessionSecret } from './auth'
import { STUDIO_NAME, emailShell, esc, isDev, ownerAddress, siteUrl } from './brand'
import { hmacSign, hmacVerify, randomToken, sha256Hex } from './crypto'
import { sendMail } from './mail'
import { rateLimit } from './rateLimit'

// Client zone: a client logs in with a one-time link sent to their email and sees
// their projects (stage, next step, milestones, invoices, shared files).
//
// Login links: 32 random bytes, only their SHA-256 hash is stored, valid 30 minutes,
// usable once. The link opens /klient/prihlaseni, whose script POSTs the token, so
// mail scanners that pre-open links don't use it up.
//
// Sessions: stateless signed tokens `<clientId>.<sessionVersion>.<expiresAtMs>.<hmac>`,
// HMAC-SHA256 keyed from SESSION_SECRET with a label of their own (an admin token is never a
// valid client token and the other way round). Bumping clients.session_version
// signs a client out everywhere; deleting the client does too.
//
// Uploaded files live in R2 (the IMAGES bucket, keys under files/) and are only ever
// served as downloads. Login emails go through sendMail(): locally they land in the
// admin Outbox, so the whole login can be tried without sending anything.
const LINK_TTL_MS = 30 * 60 * 1000
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000
const MAX_FILE_BYTES = 10 * 1024 * 1024
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const STAGES = ['brief', 'design', 'build', 'review', 'live', 'paused'] as const
const INVOICE_STATUSES = ['unpaid', 'paid', 'cancelled'] as const

// Uploads are always served back as downloads (never inline), but executables and
// scripts have no business in a client zone anyway.
const ALLOWED_EXTENSIONS = new Set([
  'pdf', 'png', 'jpg', 'jpeg', 'webp', 'gif', 'avif', 'heic', 'svg', 'tif', 'tiff',
  'doc', 'docx', 'odt', 'rtf', 'txt', 'md', 'csv', 'xls', 'xlsx', 'ods', 'ppt', 'pptx', 'odp',
  'zip', 'rar', '7z', 'ai', 'eps', 'psd', 'fig', 'sketch', 'xd', 'indd',
  'mp4', 'mov', 'webm', 'mp3', 'wav', 'ttf', 'otf', 'woff', 'woff2',
])

/* ---------- small helpers ---------- */

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const optDate = (v: unknown) => {
  const s = str(v, 10)
  return DATE_RE.test(s) ? s : null
}
const httpUrl = (v: unknown) => {
  const s = str(v, 500)
  if (!s) return ''
  try {
    const u = new URL(s)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : ''
  } catch {
    return ''
  }
}
const pick = <T extends readonly string[]>(v: unknown, list: T, fallback: T[number]): T[number] =>
  typeof v === 'string' && (list as readonly string[]).includes(v) ? (v as T[number]) : fallback
const fileExt = (name: string) => name.split('.').pop()?.toLowerCase() ?? ''
const cleanFileName = (name: string) =>
  name.replace(/[\\/\0\r\n"]/g, '_').replace(/\s+/g, ' ').trim().slice(0, 200) || 'soubor'

type ZoneEnv = { Variables: { client: schema.Client; admin: schema.Admin } }
type Ctx = Context<ZoneEnv>

class ClientZoneError extends Error {
  status: 400 | 403 | 404 | 409 | 413 | 500
  constructor(message: string, status: 400 | 403 | 404 | 409 | 413 | 500 = 400) {
    super(message)
    this.status = status
  }
}

/* ---------- client sessions ---------- */

const CLIENT_LABEL = 'client-session:v2'
const secretOrThrow = () => {
  const s = sessionSecret()
  if (!s) throw new ClientZoneError('SESSION_SECRET is not configured', 500)
  return s
}

const issueClientToken = async (client: schema.Client) => {
  const expiresAt = Date.now() + SESSION_TTL_MS
  const payload = `${client.id}.${client.sessionVersion}.${expiresAt}`
  return { token: `${payload}.${await hmacSign(secretOrThrow(), CLIENT_LABEL, payload)}`, expiresAt }
}

/** The client behind a request's bearer token, or null. */
const clientFromRequest = async (c: Ctx): Promise<schema.Client | null> => {
  const header = c.req.header('authorization')
  if (!header?.startsWith('Bearer ')) return null
  const parts = header.slice(7).trim().split('.')
  if (parts.length !== 4) return null
  const [id, version, expiresAt, signature] = parts
  if (!UUID_RE.test(id) || !/^\d+$/.test(version) || !/^\d+$/.test(expiresAt)) return null
  if (Number(expiresAt) <= Date.now()) return null
  const secret = sessionSecret()
  if (!secret || !(await hmacVerify(secret, CLIENT_LABEL, `${id}.${version}.${expiresAt}`, signature))) return null
  const client = await db.query.clients.findFirst({ where: eq(schema.clients.id, id) })
  if (!client || client.sessionVersion !== Number(version)) return null
  return client
}

/* ---------- emails ---------- */

/** Create a one-time login link for a client and email it. */
const sendLoginLink = async (client: schema.Client, invite: boolean) => {
  const raw = randomToken(32)
  await db.insert(schema.clientLoginTokens).values({
    clientId: client.id,
    tokenHash: await sha256Hex(raw),
    expiresAt: new Date(Date.now() + LINK_TTL_MS),
  })
  const link = `${siteUrl()}/klient/prihlaseni?token=${raw}`
  if (isDev()) console.log(`[client zone] login link for ${client.email}: ${link}`)

  const title = invite ? 'Vaše klientská zóna je připravená' : 'Přihlášení do klientské zóny'
  const intro = invite
    ? 'připravili jsme pro vás klientskou zónu. Najdete v ní, v jaké fázi je váš projekt, co je na řadě, faktury a podklady na jednom místě.'
    : 'tady je odkaz pro přihlášení do klientské zóny.'
  await sendMail({
    to: client.email,
    replyTo: ownerAddress(),
    subject: title,
    html: emailShell(title, `<p style="margin:0 0 20px">Dobrý den ${esc(client.name)},<br>${intro}</p>
      <p style="margin:0 0 20px"><a href="${link}" style="display:inline-block;background:#1C1B1A;color:#EDEAE4;text-decoration:none;padding:12px 20px;font-weight:600">Otevřít klientskou zónu</a></p>
      <p style="margin:0;font-size:14px;color:#67635D">Odkaz platí 30 minut a jde použít jen jednou. Pak si kdykoli pošlete nový na <a href="${siteUrl()}/klient" style="color:#B83218">${siteUrl().replace(/^https?:\/\//, '')}/klient</a>. Pokud jste o přihlášení nežádali, e-mail klidně ignorujte.</p>`),
    text: `Dobrý den ${client.name},\n\n${intro}\n\nOtevřít klientskou zónu: ${link}\n\nOdkaz platí 30 minut a jde použít jen jednou. Nový si pošlete na ${siteUrl()}/klient.\n\n${STUDIO_NAME}\n${siteUrl()}`,
  })
}

/* ---------- data shaping ---------- */

const fileMeta = (f: schema.ClientFile) => ({
  id: f.id,
  name: f.name,
  url: f.url,
  isUpload: f.r2Key !== null,
  mimeType: f.mimeType,
  size: f.size,
  uploadedBy: f.uploadedBy,
  createdAt: f.createdAt,
})

/** Every project of a client with milestones, invoices and files (file bytes left out). */
const projectsFor = async (clientId: string) => {
  const projects = await db
    .select()
    .from(schema.clientProjects)
    .where(eq(schema.clientProjects.clientId, clientId))
    .orderBy(desc(schema.clientProjects.createdAt))
  if (!projects.length) return []
  const ids = projects.map((p) => p.id)
  const [milestones, invoices, files] = await Promise.all([
    db.select().from(schema.clientMilestones)
      .where(inArray(schema.clientMilestones.projectId, ids))
      .orderBy(asc(schema.clientMilestones.order), asc(schema.clientMilestones.createdAt)),
    db.select().from(schema.clientInvoices)
      .where(inArray(schema.clientInvoices.projectId, ids))
      .orderBy(desc(schema.clientInvoices.issuedOn), desc(schema.clientInvoices.createdAt)),
    db.select({
      id: schema.clientFiles.id,
      projectId: schema.clientFiles.projectId,
      name: schema.clientFiles.name,
      url: schema.clientFiles.url,
      r2Key: schema.clientFiles.r2Key,
      mimeType: schema.clientFiles.mimeType,
      size: schema.clientFiles.size,
      uploadedBy: schema.clientFiles.uploadedBy,
      hidden: schema.clientFiles.hidden,
      createdAt: schema.clientFiles.createdAt,
    }).from(schema.clientFiles)
      .where(inArray(schema.clientFiles.projectId, ids))
      .orderBy(desc(schema.clientFiles.createdAt)),
  ])
  return projects.map((p) => ({
    ...p,
    milestones: milestones.filter((m) => m.projectId === p.id),
    invoices: invoices.filter((i) => i.projectId === p.id),
    files: files
      .filter((f) => f.projectId === p.id && !f.hidden)
      .map(({ r2Key, ...f }) => ({ ...f, isUpload: r2Key !== null })),
  }))
}

/* ---------- files ---------- */

const readUpload = async (form: FormData | null) => {
  const file = form?.get('file')
  if (!(file instanceof File) || file.size === 0) throw new ClientZoneError('Vyberte soubor.')
  if (file.size > MAX_FILE_BYTES) throw new ClientZoneError('Soubor je větší než 10 MB. Pošlete ho prosím odkazem.', 413)
  const name = cleanFileName(file.name)
  if (!ALLOWED_EXTENSIONS.has(fileExt(name))) {
    throw new ClientZoneError('Tento typ souboru nejde nahrát. Zabalte ho prosím do ZIP nebo pošlete odkazem.')
  }
  return { name, file, mimeType: str(file.type, 100) || 'application/octet-stream', size: file.size }
}

/** Store an upload in R2; returns its key. */
const putFile = async (up: Awaited<ReturnType<typeof readUpload>>) => {
  const key = `files/${crypto.randomUUID()}`
  await env.IMAGES.put(key, up.file.stream(), {
    httpMetadata: { contentType: 'application/octet-stream' },
    customMetadata: { name: up.name, mimeType: up.mimeType },
  })
  return key
}

/** Remove the R2 objects of file rows that are being deleted. */
const dropObjects = async (keys: (string | null | undefined)[]) => {
  const list = keys.filter((k): k is string => !!k)
  if (list.length) await env.IMAGES.delete(list).catch((err) => console.error('R2 delete failed:', err))
}

/** R2 keys of every uploaded file under the given client projects. */
const keysOfProjects = async (projectIds: string[]) =>
  projectIds.length
    ? (await db.select({ k: schema.clientFiles.r2Key }).from(schema.clientFiles)
        .where(and(inArray(schema.clientFiles.projectId, projectIds), isNotNull(schema.clientFiles.r2Key)))).map((r) => r.k)
    : []

const formOf = (c: Ctx) => c.req.formData().catch(() => null)

/** Send a stored file as a download. Never inline, so nothing uploaded runs on our origin. */
const download = async (c: Ctx, f: schema.ClientFile) => {
  const obj = f.r2Key ? await env.IMAGES.get(f.r2Key) : null
  if (!obj) return c.json({ success: false, error: 'Soubor nenalezen' }, 404)
  const ascii = f.name.replace(/[^\x20-\x7e]/g, '_')
  c.header('Content-Type', 'application/octet-stream')
  c.header('Content-Disposition', `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(f.name)}`)
  c.header('Cache-Control', 'private, no-store')
  c.header('Content-Security-Policy', "default-src 'none'; sandbox")
  return c.body(obj.body)
}

const uploadLimit = bodyLimit({
  maxSize: MAX_FILE_BYTES + 512 * 1024,
  onError: (c) => c.json({ success: false, error: 'Soubor je větší než 10 MB. Pošlete ho prosím odkazem.' }, 413),
})

const handle = (fn: (c: Ctx) => Promise<Response>) => async (c: Ctx) => {
  try {
    return await fn(c)
  } catch (err) {
    if (err instanceof ClientZoneError) return c.json({ success: false, error: err.message }, err.status)
    console.error('Client zone error:', err)
    return c.json({ success: false, error: 'Něco se pokazilo. Zkuste to prosím znovu.' }, 500)
  }
}

const body = async (c: Ctx): Promise<Record<string, unknown>> => {
  const b = await c.req.json().catch(() => null)
  return b && typeof b === 'object' ? (b as Record<string, unknown>) : {}
}

const idParam = (c: Ctx, name = 'id') => {
  const id = c.req.param(name) ?? ''
  if (!UUID_RE.test(id)) throw new ClientZoneError('Neplatné ID', 404)
  return id
}

/* ---------- routes ---------- */

const app = new Hono<ZoneEnv>()

const loginLimiter = rateLimit({
  name: 'client-login',
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Příliš mnoho pokusů. Zkuste to prosím za 15 minut.',
})
const verifyLimiter = rateLimit({
  name: 'client-verify',
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Příliš mnoho pokusů. Zkuste to prosím za 15 minut.',
})
const clientUploadLimiter = rateLimit({
  name: 'client-upload',
  windowMs: 60 * 60 * 1000,
  max: 30,
  message: 'Příliš mnoho nahraných souborů. Zkuste to prosím později.',
})

// POST /api/klient/login {email}: always the same answer, so nobody can probe
// which emails are clients.
app.post('/klient/login', loginLimiter, handle(async (c) => {
  const b = await body(c)
  const email = str(b.email, 320).toLowerCase()
  if (!EMAIL_RE.test(email)) throw new ClientZoneError('Zadejte prosím platný e-mail.')
  const client = await db.query.clients.findFirst({ where: eq(schema.clients.email, email) })
  if (client) {
    // at most 3 links per client per 15 minutes, whatever IP asks
    const [{ n }] = await db
      .select({ n: sql<number>`count(*)` })
      .from(schema.clientLoginTokens)
      .where(and(
        eq(schema.clientLoginTokens.clientId, client.id),
        gt(schema.clientLoginTokens.createdAt, new Date(Date.now() - 15 * 60 * 1000)),
      ))
    if (n < 3) {
      try {
        await sendLoginLink(client, false)
      } catch (err) {
        console.error('Client login email failed:', err)
      }
    }
  }
  return c.json({ success: true })
}))

// POST /api/klient/verify {token}: trade a login link for a session
app.post('/klient/verify', verifyLimiter, handle(async (c) => {
  const b = await body(c)
  const raw = str(b.token, 100)
  const invalid = new ClientZoneError('Odkaz je neplatný nebo už vypršel. Pošlete si prosím nový.', 400)
  if (!/^[A-Za-z0-9_-]{40,60}$/.test(raw)) throw invalid
  const [used] = await db
    .update(schema.clientLoginTokens)
    .set({ usedAt: new Date() })
    .where(and(
      eq(schema.clientLoginTokens.tokenHash, await sha256Hex(raw)),
      isNull(schema.clientLoginTokens.usedAt),
      gt(schema.clientLoginTokens.expiresAt, new Date()),
    ))
    .returning()
  if (!used) throw invalid
  const [client] = await db
    .update(schema.clients)
    .set({ lastLoginAt: new Date() })
    .where(eq(schema.clients.id, used.clientId))
    .returning()
  if (!client) throw invalid
  return c.json({ success: true, ...(await issueClientToken(client)) })
}))

// Every other /klient route needs a client session.
app.use('/klient/*', async (c, next) => {
  if (c.req.path === '/api/klient/login' || c.req.path === '/api/klient/verify') return next()
  const client = await clientFromRequest(c)
  if (!client) return c.json({ success: false, error: 'Unauthorized' }, 401)
  c.set('client', client)
  c.header('Cache-Control', 'private, no-store')
  await next()
})
const currentClient = (c: Ctx) => c.get('client')

app.get('/klient/me', handle(async (c) => {
  const client = currentClient(c)
  return c.json({
    success: true,
    data: {
      client: { name: client.name, email: client.email, company: client.company },
      projects: await projectsFor(client.id),
    },
  })
}))

/** A file row, only if it belongs to one of the client's projects. */
const clientFile = async (clientId: string, fileId: string) => {
  const [row] = await db
    .select({ file: schema.clientFiles })
    .from(schema.clientFiles)
    .innerJoin(schema.clientProjects, eq(schema.clientFiles.projectId, schema.clientProjects.id))
    .where(and(eq(schema.clientFiles.id, fileId), eq(schema.clientProjects.clientId, clientId)))
  if (!row) throw new ClientZoneError('Soubor nenalezen', 404)
  return row.file
}

app.get('/klient/files/:id', handle(async (c) => download(c, await clientFile(currentClient(c).id, idParam(c)))))

// The client sends materials (texts, logos, photos) to one of their projects.
app.post('/klient/projects/:id/files', clientUploadLimiter, uploadLimit, handle(async (c) => {
  const client = currentClient(c)
  const projectId = idParam(c)
  const project = await db.query.clientProjects.findFirst({
    where: and(eq(schema.clientProjects.id, projectId), eq(schema.clientProjects.clientId, client.id)),
  })
  if (!project) throw new ClientZoneError('Projekt nenalezen', 404)
  const up = await readUpload(await formOf(c))
  const r2Key = await putFile(up)
  const [file] = await db.insert(schema.clientFiles).values({
    projectId, name: up.name, r2Key, mimeType: up.mimeType, size: up.size, uploadedBy: 'client',
  }).returning()
  try {
    await sendMail({
      to: ownerAddress(),
      replyTo: client.email,
      subject: `Nový podklad: ${client.name}, ${project.title}`,
      html: emailShell('Klient nahrál podklad', `<p style="margin:0">${esc(client.name)} nahrál do projektu <strong>${esc(project.title)}</strong> soubor ${esc(up.name)} (${Math.ceil(up.size / 1024)} kB). Najdete ho v administraci.</p>`),
      text: `${client.name} nahrál do projektu ${project.title} soubor ${up.name}. Najdete ho v administraci: ${siteUrl()}/admin`,
    })
  } catch (err) {
    console.error('Upload notification failed:', err)
  }
  return c.json({ success: true, data: fileMeta(file) })
}))

// The client removes a file they uploaded themselves.
app.delete('/klient/files/:id', handle(async (c) => {
  const file = await clientFile(currentClient(c).id, idParam(c))
  if (file.uploadedBy !== 'client') throw new ClientZoneError('Tento soubor může smazat jen studio.', 403)
  await db.delete(schema.clientFiles).where(eq(schema.clientFiles.id, file.id))
  await dropObjects([file.r2Key])
  return c.json({ success: true })
}))

/* ---------- admin (behind the /admin/* session check in api/app.ts) ---------- */

const clientInput = (b: Record<string, unknown>) => {
  const name = str(b.name, 200)
  const email = str(b.email, 320).toLowerCase()
  if (!name || !EMAIL_RE.test(email)) throw new ClientZoneError('Vyplňte jméno a platný e-mail.')
  return { name, email, company: str(b.company, 200) }
}
const uniqueEmail = (err: unknown): never => {
  if (isUniqueViolation(err)) throw new ClientZoneError('Klient s tímto e-mailem už existuje.', 409)
  throw err
}

app.get('/admin/clients', handle(async (c) => {
  const rows = await db
    .select({
      id: schema.clients.id,
      name: schema.clients.name,
      email: schema.clients.email,
      company: schema.clients.company,
      lastLoginAt: schema.clients.lastLoginAt,
      createdAt: schema.clients.createdAt,
      projectCount: sql<number>`(select count(*) from client_projects p where p.client_id = "clients"."id")`,
    })
    .from(schema.clients)
    .orderBy(asc(schema.clients.name))
  return c.json({ success: true, data: rows })
}))

app.post('/admin/clients', handle(async (c) => {
  const input = clientInput(await body(c))
  const [client] = await db.insert(schema.clients).values(input).returning().catch(uniqueEmail)
  return c.json({ success: true, data: client })
}))

app.get('/admin/clients/:id', handle(async (c) => {
  const id = idParam(c)
  const client = await db.query.clients.findFirst({ where: eq(schema.clients.id, id) })
  if (!client) throw new ClientZoneError('Klient nenalezen', 404)
  const projects = await projectsFor(id)
  // the admin also sees invoice PDFs, which are hidden from the materials list
  const hidden = projects.length
    ? await db.select({
        id: schema.clientFiles.id, projectId: schema.clientFiles.projectId, name: schema.clientFiles.name,
      }).from(schema.clientFiles).where(and(
        inArray(schema.clientFiles.projectId, projects.map((p) => p.id)),
        eq(schema.clientFiles.hidden, true),
      ))
    : []
  return c.json({ success: true, data: { client, projects, invoiceFiles: hidden } })
}))

app.put('/admin/clients/:id', handle(async (c) => {
  const id = idParam(c)
  const [client] = await db.update(schema.clients).set(clientInput(await body(c)))
    .where(eq(schema.clients.id, id)).returning().catch(uniqueEmail)
  if (!client) throw new ClientZoneError('Klient nenalezen', 404)
  return c.json({ success: true, data: client })
}))

app.delete('/admin/clients/:id', handle(async (c) => {
  const id = idParam(c)
  const projectIds = (await db.select({ id: schema.clientProjects.id }).from(schema.clientProjects)
    .where(eq(schema.clientProjects.clientId, id))).map((p) => p.id)
  const keys = await keysOfProjects(projectIds)
  await db.delete(schema.clients).where(eq(schema.clients.id, id))
  await dropObjects(keys)
  return c.json({ success: true })
}))

// Email the client a login link (an invitation the first time).
app.post('/admin/clients/:id/invite', handle(async (c) => {
  const client = await db.query.clients.findFirst({ where: eq(schema.clients.id, idParam(c)) })
  if (!client) throw new ClientZoneError('Klient nenalezen', 404)
  await sendLoginLink(client, !client.lastLoginAt)
  return c.json({ success: true })
}))

// Sign the client out on every device.
app.post('/admin/clients/:id/logout', handle(async (c) => {
  await db.update(schema.clients)
    .set({ sessionVersion: sql`${schema.clients.sessionVersion} + 1` })
    .where(eq(schema.clients.id, idParam(c)))
  return c.json({ success: true })
}))

const projectInput = (b: Record<string, unknown>) => {
  const title = str(b.title, 200)
  if (!title) throw new ClientZoneError('Vyplňte název projektu.')
  return {
    title,
    stage: pick(b.stage, STAGES, 'brief'),
    summary: str(b.summary, 5000),
    nextStep: str(b.nextStep, 1000),
    nextStepOwner: pick(b.nextStepOwner, ['me', 'client'] as const, 'me'),
    previewUrl: httpUrl(b.previewUrl),
  }
}

app.post('/admin/clients/:id/projects', handle(async (c) => {
  const clientId = idParam(c)
  const [project] = await db.insert(schema.clientProjects)
    .values({ clientId, ...projectInput(await body(c)) }).returning()
  return c.json({ success: true, data: project })
}))

app.put('/admin/client-projects/:id', handle(async (c) => {
  const [project] = await db.update(schema.clientProjects)
    .set({ ...projectInput(await body(c)), updatedAt: new Date() })
    .where(eq(schema.clientProjects.id, idParam(c))).returning()
  if (!project) throw new ClientZoneError('Projekt nenalezen', 404)
  return c.json({ success: true, data: project })
}))

app.delete('/admin/client-projects/:id', handle(async (c) => {
  const id = idParam(c)
  const keys = await keysOfProjects([id])
  await db.delete(schema.clientProjects).where(eq(schema.clientProjects.id, id))
  await dropObjects(keys)
  return c.json({ success: true })
}))

const touch = (projectId: string) =>
  db.update(schema.clientProjects).set({ updatedAt: new Date() }).where(eq(schema.clientProjects.id, projectId))

app.post('/admin/client-projects/:id/milestones', handle(async (c) => {
  const projectId = idParam(c)
  const b = await body(c)
  const title = str(b.title, 200)
  if (!title) throw new ClientZoneError('Vyplňte název milníku.')
  const [{ next }] = await db
    .select({ next: sql<number>`coalesce(max(${schema.clientMilestones.order}), -1) + 1` })
    .from(schema.clientMilestones).where(eq(schema.clientMilestones.projectId, projectId))
  const [m] = await db.insert(schema.clientMilestones)
    .values({ projectId, title, dueDate: optDate(b.dueDate), order: next }).returning()
  await touch(projectId)
  return c.json({ success: true, data: m })
}))

app.put('/admin/client-milestones/:id', handle(async (c) => {
  const b = await body(c)
  const set: Partial<schema.ClientMilestone> = {}
  if ('title' in b) {
    const title = str(b.title, 200)
    if (!title) throw new ClientZoneError('Vyplňte název milníku.')
    set.title = title
  }
  if ('dueDate' in b) set.dueDate = optDate(b.dueDate)
  if ('done' in b) set.done = b.done === true
  if ('order' in b && Number.isInteger(b.order)) set.order = b.order as number
  if (!Object.keys(set).length) throw new ClientZoneError('Nic ke změně.')
  const [m] = await db.update(schema.clientMilestones).set(set)
    .where(eq(schema.clientMilestones.id, idParam(c))).returning()
  if (!m) throw new ClientZoneError('Milník nenalezen', 404)
  await touch(m.projectId)
  return c.json({ success: true, data: m })
}))

app.delete('/admin/client-milestones/:id', handle(async (c) => {
  await db.delete(schema.clientMilestones).where(eq(schema.clientMilestones.id, idParam(c)))
  return c.json({ success: true })
}))

const invoiceInput = (b: Record<string, unknown>) => {
  const number = str(b.number, 50)
  const amount = Number(String(b.amount ?? '').replace(/\s/g, '').replace(',', '.'))
  const issuedOn = optDate(b.issuedOn)
  if (!number || !Number.isFinite(amount) || amount < 0 || amount > 20_000_000 || !issuedOn) {
    throw new ClientZoneError('Vyplňte číslo faktury, částku a datum vystavení.')
  }
  return {
    number,
    label: str(b.label, 200),
    amountHal: Math.round(amount * 100),
    issuedOn,
    dueOn: optDate(b.dueOn),
    status: pick(b.status, INVOICE_STATUSES, 'unpaid'),
    url: httpUrl(b.url),
  }
}

// Invoice: JSON, or multipart with the same fields plus an optional PDF in `file`.
const invoiceRequest = async (c: Ctx) => {
  if (c.req.header('content-type')?.startsWith('multipart/form-data')) {
    const form = await formOf(c)
    const fields = Object.fromEntries([...(form?.entries() ?? [])].filter(([, v]) => typeof v === 'string'))
    const file = form?.get('file')
    const hasFile = file instanceof File && file.size > 0
    return { input: invoiceInput(fields), upload: hasFile ? await readUpload(form) : null }
  }
  return { input: invoiceInput(await body(c)), upload: null }
}

const storeInvoiceFile = async (projectId: string, upload: Awaited<ReturnType<typeof readUpload>>) => {
  const r2Key = await putFile(upload)
  const [f] = await db.insert(schema.clientFiles).values({
    projectId, name: upload.name, r2Key, mimeType: upload.mimeType, size: upload.size,
    uploadedBy: 'admin', hidden: true,
  }).returning({ id: schema.clientFiles.id })
  return f.id
}

app.post('/admin/client-projects/:id/invoices', uploadLimit, handle(async (c) => {
  const projectId = idParam(c)
  const { input, upload } = await invoiceRequest(c)
  const fileId = upload ? await storeInvoiceFile(projectId, upload) : null
  const [inv] = await db.insert(schema.clientInvoices).values({ projectId, ...input, fileId }).returning()
  await touch(projectId)
  return c.json({ success: true, data: inv })
}))

app.put('/admin/client-invoices/:id', uploadLimit, handle(async (c) => {
  const id = idParam(c)
  const current = await db.query.clientInvoices.findFirst({ where: eq(schema.clientInvoices.id, id) })
  if (!current) throw new ClientZoneError('Faktura nenalezena', 404)
  const { input, upload } = await invoiceRequest(c)
  let fileId = current.fileId
  if (upload) {
    fileId = await storeInvoiceFile(current.projectId, upload)
    if (current.fileId) {
      const [old] = await db.delete(schema.clientFiles).where(eq(schema.clientFiles.id, current.fileId)).returning()
      await dropObjects([old?.r2Key])
    }
  }
  const [inv] = await db.update(schema.clientInvoices).set({ ...input, fileId })
    .where(eq(schema.clientInvoices.id, id)).returning()
  return c.json({ success: true, data: inv })
}))

app.delete('/admin/client-invoices/:id', handle(async (c) => {
  const [inv] = await db.delete(schema.clientInvoices)
    .where(eq(schema.clientInvoices.id, idParam(c))).returning()
  if (inv?.fileId) {
    const [old] = await db.delete(schema.clientFiles).where(eq(schema.clientFiles.id, inv.fileId)).returning()
    await dropObjects([old?.r2Key])
  }
  return c.json({ success: true })
}))

// Material: multipart with `file`, or JSON {name, url} for a link.
app.post('/admin/client-projects/:id/files', uploadLimit, handle(async (c) => {
  const projectId = idParam(c)
  let values: typeof schema.clientFiles.$inferInsert
  if (c.req.header('content-type')?.startsWith('multipart/form-data')) {
    const up = await readUpload(await formOf(c))
    values = { projectId, name: up.name, r2Key: await putFile(up), mimeType: up.mimeType, size: up.size }
  } else {
    const b = await body(c)
    const url = httpUrl(b.url)
    if (!url) throw new ClientZoneError('Zadejte platný odkaz (https://…).')
    values = { projectId, name: str(b.name, 200) || new URL(url).hostname, url }
  }
  const [file] = await db.insert(schema.clientFiles).values({ ...values, uploadedBy: 'admin' }).returning()
  await touch(projectId)
  return c.json({ success: true, data: fileMeta(file) })
}))

app.get('/admin/client-files/:id', handle(async (c) => {
  const file = await db.query.clientFiles.findFirst({ where: eq(schema.clientFiles.id, idParam(c)) })
  if (!file) throw new ClientZoneError('Soubor nenalezen', 404)
  return download(c, file)
}))

app.delete('/admin/client-files/:id', handle(async (c) => {
  const id = idParam(c)
  await db.update(schema.clientInvoices).set({ fileId: null }).where(eq(schema.clientInvoices.fileId, id))
  const [old] = await db.delete(schema.clientFiles).where(eq(schema.clientFiles.id, id)).returning()
  await dropObjects([old?.r2Key])
  return c.json({ success: true })
}))

export default app
