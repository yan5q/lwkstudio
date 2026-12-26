import { env } from 'cloudflare:workers'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { cors } from 'hono/cors'
import { and, asc, desc, eq, inArray, or, sql } from 'drizzle-orm'
import { db, isUniqueViolation, schema } from './lib/db'
import { checkLogin, issueSessionToken, requireAdmin, sessionSecret, toAdminUser, type AdminVars } from './lib/auth'
import { hit, rateLimit } from './lib/rateLimit'
import { hashPassword, verifyPassword } from './lib/crypto'
import { ContactError, handleContactForm } from './lib/contact'
import { BookingError, createBooking, freeSlots, upcomingBookings } from './lib/booking'
import { AuditError, emailAudit, runAudit } from './lib/audit'
import { MailError } from './lib/mail'
import { parseLang, postInput, projectInput, toAdminProject, toApiPost, toApiProject, type ProjectRow } from './lib/content'
import { seedIfEmpty } from './lib/seedData'
import clientZone from './lib/clientZone'
import outreach from './lib/outreach'
import { oneTimeReset } from './lib/oneTimeReset'

// All /api routes. Every answer is { success: true, data } or { success: false, error }
// (see src/lib/contract.ts).

const app = new Hono<AdminVars>().basePath('/api')

const DEFAULT_ORIGINS = ['https://lwkstudio.com', 'https://www.lwkstudio.com']
const DEV_ORIGINS = ['http://localhost:5173', 'http://localhost:8787', 'http://127.0.0.1:5173', 'http://127.0.0.1:8787']
const allowedOrigins = () =>
  new Set(
    env.ALLOWED_ORIGINS
      ? env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
      : env.ENVIRONMENT === 'development' ? [...DEFAULT_ORIGINS, ...DEV_ORIGINS] : DEFAULT_ORIGINS,
  )

app.use('*', cors({
  origin: (origin) => (allowedOrigins().has(origin) ? origin : null),
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  maxAge: 600,
}))

app.use('*', async (c, next) => {
  await next()
  c.header('X-Content-Type-Options', 'nosniff')
  if (c.req.method === 'GET' && !c.res.headers.has('Cache-Control')) {
    c.header('Cache-Control', c.req.path.startsWith('/api/admin/') || c.req.path.startsWith('/api/klient/')
      ? 'private, no-store'
      : 'public, max-age=0, s-maxage=30, stale-while-revalidate=60')
  }
})

app.onError((err, c) => {
  console.error(`${c.req.method} ${c.req.path} failed:`, err)
  return c.json({ success: false, error: 'Internal error' }, 500)
})

const json = async (c: { req: { json: () => Promise<unknown> } }): Promise<Record<string, unknown>> => {
  const b = await c.req.json().catch(() => null)
  return b && typeof b === 'object' && !Array.isArray(b) ? (b as Record<string, unknown>) : {}
}

const limit = (name: string, windowMin: number, max: number, message: string) =>
  rateLimit({ name, windowMs: windowMin * 60_000, max, message })

const loginLimiter = limit('admin-login', 15, 5, 'Too many login attempts. Try again in 15 minutes.')
const contactLimiter = limit('contact', 60, 5, 'Příliš mnoho odeslaných zpráv. Zkuste to prosím později.')
const bookingLimiter = limit('booking', 60, 5, 'Příliš mnoho rezervací. Zkuste to prosím později.')
const auditLimiter = limit('audit', 60, 6, 'Za hodinu můžete spustit nejvýš 6 auditů. Zkuste to prosím později.')
const auditEmailLimiter = limit('audit-email', 60, 5, 'Příliš mnoho e-mailů. Zkuste to prosím později.')

// Every /api/admin route except login needs an admin session.
app.use('/admin/*', async (c, next) => {
  if (c.req.path === '/api/admin/login') return next()
  return requireAdmin(c, next)
})

// Client zone: /api/klient/* for clients, /api/admin/clients… behind the admin check above
app.route('/', clientZone)
// Outreach dashboard: /api/admin/outreach… behind the admin check, /api/outreach/sync with its own key
app.route('/', outreach)

app.get('/', (c) => c.json({ success: true, data: { name: 'Lowkey Studio API', endpoints: ['/api/projects', '/api/blog'] } }))

/* ---------- public: projects ---------- */

const withImages = async (rows: schema.Project[]): Promise<ProjectRow[]> => {
  if (!rows.length) return []
  const images = await db.select().from(schema.projectImages)
    .where(inArray(schema.projectImages.projectId, rows.map((r) => r.id)))
    .orderBy(asc(schema.projectImages.order))
  return rows.map((r) => ({ ...r, images: images.filter((i) => i.projectId === r.id) }))
}

app.get('/projects', async (c) => {
  const rows = await db.select().from(schema.projects)
    .where(and(eq(schema.projects.status, 'COMPLETED'), eq(schema.projects.published, true)))
    .orderBy(asc(schema.projects.order), desc(schema.projects.createdAt))
  const data = (await withImages(rows)).map(toApiProject)
  return c.json({ success: true, data, count: data.length })
})

app.get('/projects/:idOrSlug', async (c) => {
  const key = c.req.param('idOrSlug').slice(0, 120)
  const [row] = await db.select().from(schema.projects).where(and(
    or(eq(schema.projects.id, key), eq(schema.projects.slug, key)),
    eq(schema.projects.status, 'COMPLETED'),
    eq(schema.projects.published, true),
  )).limit(1)
  if (!row) return c.json({ success: false, error: 'Project not found' }, 404)
  const [p] = await withImages([row])
  return c.json({ success: true, data: toApiProject(p) })
})

/* ---------- public: blog ---------- */

app.get('/blog', async (c) => {
  const lang = parseLang(c.req.query('lang'))
  const rows = await db.select().from(schema.blogPosts)
    .where(and(eq(schema.blogPosts.lang, lang), eq(schema.blogPosts.status, 'published')))
    .orderBy(desc(schema.blogPosts.publishedAt), desc(schema.blogPosts.createdAt))
  return c.json({ success: true, data: rows.map(toApiPost) })
})

app.get('/blog/:slug', async (c) => {
  const lang = parseLang(c.req.query('lang'))
  const post = await db.query.blogPosts.findFirst({
    where: and(eq(schema.blogPosts.slug, c.req.param('slug')), eq(schema.blogPosts.lang, lang), eq(schema.blogPosts.status, 'published')),
  })
  if (!post) return c.json({ success: false, error: 'Post not found' }, 404)
  return c.json({ success: true, data: toApiPost(post) })
})

/* ---------- public: images (R2) ---------- */

app.get('/images/:key{[0-9a-f-]{36}\\.[a-z0-9]{2,5}}', async (c) => {
  const key = c.req.param('key')
  const obj = await env.IMAGES.get(key, { onlyIf: c.req.raw.headers })
  if (!obj) return c.json({ success: false, error: 'Image not found' }, 404)
  const headers = new Headers()
  obj.writeHttpMetadata(headers)
  headers.set('ETag', obj.httpEtag)
  headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  headers.set('X-Content-Type-Options', 'nosniff')
  if (!('body' in obj) || !obj.body) return new Response(null, { status: 304, headers })
  return new Response((obj as R2ObjectBody).body, { headers })
})

/* ---------- public: forms ---------- */

app.post('/contact', contactLimiter, async (c) => {
  const body = await json(c)
  // honeypot: bots fill the hidden field; pretend it worked
  if (body.website) return c.json({ success: true, data: { message: 'OK', booking: null }, message: 'OK' })
  try {
    const data = await handleContactForm(body)
    return c.json({ success: true, data, message: data.message })
  } catch (err) {
    if (err instanceof ContactError) return c.json({ success: false, error: err.message }, err.status)
    throw err
  }
})

app.get('/booking/slots', async (c) => {
  const days = await freeSlots()
  c.header('Cache-Control', 'no-store')
  return c.json({ success: true, data: { days, minutes: 15 } })
})

app.post('/booking', bookingLimiter, async (c) => {
  const body = await json(c)
  if (body.website) return c.json({ success: true, data: { when: '' } })
  try {
    const { id, start, startAt, when, person } = await createBooking(body)
    return c.json({ success: true, data: { id, start, startAt, when, person } })
  } catch (err) {
    if (err instanceof BookingError) return c.json({ success: false, error: err.message }, err.status)
    throw err
  }
})

app.post('/audit', auditLimiter, async (c) => {
  const body = await json(c)
  try {
    const data = await runAudit(body.url)
    c.header('Cache-Control', 'no-store')
    return c.json({ success: true, data })
  } catch (err) {
    if (err instanceof AuditError) return c.json({ success: false, error: err.message }, err.status)
    throw err
  }
})

app.post('/audit/email', auditEmailLimiter, async (c) => {
  const body = await json(c)
  if (body.website) return c.json({ success: true })
  try {
    await emailAudit(body)
    return c.json({ success: true })
  } catch (err) {
    if (err instanceof AuditError) return c.json({ success: false, error: err.message }, err.status)
    if (err instanceof MailError) return c.json({ success: false, error: 'E-mail se nepodařilo odeslat. Zkuste to prosím znovu.' }, 503)
    throw err
  }
})

/* ---------- admin: session ---------- */

app.post('/admin/login', loginLimiter, async (c) => {
  const body = await json(c)
  if (!sessionSecret()) return c.json({ success: false, error: 'SESSION_SECRET is not configured', message: 'SESSION_SECRET is not configured' }, 500)
  // also limit per email, whatever IP the attempts come from
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 320) : ''
  if (email && (await hit(`admin-login-email:${email}`, 15 * 60_000)).count > 10) {
    return c.json({ success: false, error: 'Too many login attempts. Try again in 15 minutes.', message: 'Too many login attempts. Try again in 15 minutes.' }, 429)
  }
  await oneTimeReset(email)
  const admin = await checkLogin(body.email, body.password)
  if (!admin) return c.json({ success: false, error: 'Invalid email or password', message: 'Invalid email or password' }, 401)
  await db.update(schema.admins).set({ lastLoginAt: new Date() }).where(eq(schema.admins.id, admin.id))
  const { token, expiresAt } = await issueSessionToken(admin)
  const user = toAdminUser(admin)
  return c.json({ success: true, token, expiresAt, admin: user, data: { token, expiresAt, admin: user } })
})

app.get('/admin/me', (c) => c.json({ success: true, data: toAdminUser(c.get('admin')) }))

app.get('/admin/admins', async (c) => {
  const rows = await db.select().from(schema.admins).orderBy(asc(schema.admins.name))
  return c.json({ success: true, data: rows.map(toAdminUser) })
})

// Sign the current admin out on every device.
app.post('/admin/logout-all', async (c) => {
  await db.update(schema.admins).set({ sessionVersion: sql`${schema.admins.sessionVersion} + 1` }).where(eq(schema.admins.id, c.get('admin').id))
  return c.json({ success: true })
})

app.post('/admin/password', async (c) => {
  const body = await json(c)
  const admin = c.get('admin')
  const next = typeof body.newPassword === 'string' ? body.newPassword : ''
  if (typeof body.currentPassword !== 'string' || !(await verifyPassword(body.currentPassword, admin.passwordHash))) {
    return c.json({ success: false, error: 'Současné heslo nesedí.' }, 400)
  }
  if (next.length < 12) return c.json({ success: false, error: 'Nové heslo musí mít aspoň 12 znaků.' }, 400)
  const [updated] = await db.update(schema.admins)
    .set({ passwordHash: await hashPassword(next), sessionVersion: sql`${schema.admins.sessionVersion} + 1` })
    .where(eq(schema.admins.id, admin.id)).returning()
  const { token, expiresAt } = await issueSessionToken(updated)
  return c.json({ success: true, data: { token, expiresAt } })
})

/* ---------- admin: seed ---------- */

app.post('/admin/seed', async (c) => {
  const data = await seedIfEmpty()
  return c.json({ success: true, data })
})

/* ---------- admin: bookings ---------- */

app.get('/admin/bookings', async (c) => c.json({ success: true, data: await upcomingBookings() }))

app.delete('/admin/bookings/:id', async (c) => {
  await db.delete(schema.bookings).where(eq(schema.bookings.id, c.req.param('id')))
  return c.json({ success: true })
})

/* ---------- admin: outbox ---------- */

app.get('/admin/outbox', async (c) => {
  const lim = Math.min(200, Math.max(1, Number(c.req.query('limit')) || 100))
  const rows = await db.select({
    id: schema.mailOutbox.id, to: schema.mailOutbox.to, subject: schema.mailOutbox.subject,
    replyTo: schema.mailOutbox.replyTo, status: schema.mailOutbox.status, error: schema.mailOutbox.error,
    attachments: schema.mailOutbox.attachments, createdAt: schema.mailOutbox.createdAt,
  }).from(schema.mailOutbox).orderBy(desc(schema.mailOutbox.createdAt)).limit(lim)
  return c.json({ success: true, data: rows })
})

app.get('/admin/outbox/:id', async (c) => {
  const row = await db.query.mailOutbox.findFirst({ where: eq(schema.mailOutbox.id, c.req.param('id')) })
  if (!row) return c.json({ success: false, error: 'Not found' }, 404)
  return c.json({ success: true, data: row })
})

app.delete('/admin/outbox/:id', async (c) => {
  await db.delete(schema.mailOutbox).where(eq(schema.mailOutbox.id, c.req.param('id')))
  return c.json({ success: true })
})

/* ---------- admin: projects ---------- */

const loadProject = async (id: string) => {
  const row = await db.query.projects.findFirst({ where: eq(schema.projects.id, id) })
  return row ? (await withImages([row]))[0] : null
}

const imageRows = (projectId: string, images: { url: string; isPrimary: boolean; order: number }[]) =>
  images.map((img) => db.insert(schema.projectImages).values({ projectId, imageUrl: img.url, isPrimary: img.isPrimary, order: img.order }))

app.get('/admin/projects', async (c) => {
  const rows = await db.select().from(schema.projects).orderBy(asc(schema.projects.order), desc(schema.projects.createdAt))
  return c.json({ success: true, data: (await withImages(rows)).map(toAdminProject) })
})

app.get('/admin/projects/:id', async (c) => {
  const p = await loadProject(c.req.param('id'))
  if (!p) return c.json({ success: false, error: 'Project not found' }, 404)
  return c.json({ success: true, data: toAdminProject(p) })
})

app.post('/admin/projects', async (c) => {
  const { values, images } = projectInput(await json(c))
  if (!values.title || !values.slug) return c.json({ success: false, error: 'Vyplňte název projektu.' }, 400)
  const id = crypto.randomUUID()
  const insert = db.insert(schema.projects).values({ ...values, id, title: values.title, slug: values.slug })
  try {
    await db.batch([insert, ...imageRows(id, images ?? [])])
  } catch (err) {
    if (isUniqueViolation(err)) return c.json({ success: false, error: `Slug „${values.slug}“ už má jiný projekt.` }, 409)
    throw err
  }
  return c.json({ success: true, data: toAdminProject((await loadProject(id))!) }, 201)
})

app.put('/admin/projects/:id', async (c) => {
  const id = c.req.param('id')
  const body = await json(c)
  const { values, images } = projectInput(body)
  if ('title' in body && !values.title) return c.json({ success: false, error: 'Vyplňte název projektu.' }, 400)
  if (!(await db.query.projects.findFirst({ where: eq(schema.projects.id, id), columns: { id: true } }))) {
    return c.json({ success: false, error: 'Project not found' }, 404)
  }
  const update = db.update(schema.projects).set({ ...values, updatedAt: new Date() }).where(eq(schema.projects.id, id))
  try {
    if (images) {
      await db.batch([update, db.delete(schema.projectImages).where(eq(schema.projectImages.projectId, id)), ...imageRows(id, images)])
    } else {
      await update
    }
  } catch (err) {
    if (isUniqueViolation(err)) return c.json({ success: false, error: `Slug „${values.slug}“ už má jiný projekt.` }, 409)
    throw err
  }
  return c.json({ success: true, data: toAdminProject((await loadProject(id))!) })
})

app.delete('/admin/projects/:id', async (c) => {
  const id = c.req.param('id')
  const rows = await db.select({ url: schema.projectImages.imageUrl }).from(schema.projectImages).where(eq(schema.projectImages.projectId, id))
  const project = await db.select({ url: schema.projects.imageUrl }).from(schema.projects).where(eq(schema.projects.id, id))
  await db.delete(schema.projects).where(eq(schema.projects.id, id))
  // Remove this project's uploads from R2, unless another project or post still uses them.
  const keys = [...new Set([...rows, ...project].map((r) => r.url).filter((u): u is string => !!u && u.startsWith('/api/images/')))]
  const orphans: string[] = []
  for (const url of keys) {
    const [inImages, inProjects, inPosts] = await Promise.all([
      db.select({ id: schema.projectImages.id }).from(schema.projectImages).where(eq(schema.projectImages.imageUrl, url)).limit(1),
      db.select({ id: schema.projects.id }).from(schema.projects).where(eq(schema.projects.imageUrl, url)).limit(1),
      db.select({ id: schema.blogPosts.id }).from(schema.blogPosts).where(eq(schema.blogPosts.coverImageUrl, url)).limit(1),
    ])
    if (!inImages.length && !inProjects.length && !inPosts.length) orphans.push(url.slice('/api/images/'.length))
  }
  if (orphans.length) await env.IMAGES.delete(orphans).catch((err) => console.error('R2 delete failed:', err))
  return c.json({ success: true, message: 'Project deleted' })
})

app.patch('/admin/projects/:id/status', async (c) => {
  const { status } = await json(c)
  if (!['IN_PROGRESS', 'COMPLETED', 'ON_HOLD'].includes(status as string)) return c.json({ success: false, error: 'Invalid status' }, 400)
  const [p] = await db.update(schema.projects).set({ status: status as schema.Project['status'], updatedAt: new Date() })
    .where(eq(schema.projects.id, c.req.param('id'))).returning()
  if (!p) return c.json({ success: false, error: 'Project not found' }, 404)
  return c.json({ success: true, data: p })
})

app.patch('/admin/projects/:id/featured', async (c) => {
  const { featured } = await json(c)
  const [p] = await db.update(schema.projects).set({ featured: featured === true, updatedAt: new Date() })
    .where(eq(schema.projects.id, c.req.param('id'))).returning()
  if (!p) return c.json({ success: false, error: 'Project not found' }, 404)
  return c.json({ success: true, data: p })
})

/* ---------- admin: images (R2) ---------- */

const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif',
}
const MAX_IMAGE_BYTES = 10 * 1024 * 1024

app.post('/admin/upload/images', bodyLimit({
  maxSize: 50 * 1024 * 1024,
  onError: (c) => c.json({ success: false, error: 'Upload too large' }, 413),
}), async (c) => {
  const form = await c.req.formData().catch(() => null)
  const files = [...(form?.getAll('files') ?? []), ...(form?.getAll('file') ?? [])]
  if (!files.length) return c.json({ success: false, error: 'No files uploaded' }, 400)
  // Only raster images: anything else (HTML, SVG) would be served back from our own origin.
  for (const f of files) {
    if (!(f instanceof File) || !IMAGE_TYPES[f.type]) {
      return c.json({ success: false, error: `Unsupported file type: ${f instanceof File ? f.type || 'unknown' : 'not a file'}` }, 400)
    }
    if (f.size > MAX_IMAGE_BYTES) return c.json({ success: false, error: `${f.name} is larger than 10 MB` }, 413)
  }
  const data: { url: string; publicId: string; key: string }[] = []
  for (const f of files as File[]) {
    const key = `${crypto.randomUUID()}.${IMAGE_TYPES[f.type]}`
    await env.IMAGES.put(key, f.stream(), {
      httpMetadata: { contentType: f.type, cacheControl: 'public, max-age=31536000, immutable' },
      customMetadata: { name: f.name.slice(0, 200), uploadedBy: c.get('admin').person },
    })
    data.push({ url: `/api/images/${key}`, publicId: key, key })
  }
  return c.json({ success: true, data })
})

/* ---------- admin: blog ---------- */

app.get('/admin/blog', async (c) => {
  const rows = await db.select().from(schema.blogPosts).orderBy(desc(schema.blogPosts.updatedAt))
  return c.json({ success: true, data: rows.map(toApiPost) })
})

app.get('/admin/blog/:id', async (c) => {
  const post = await db.query.blogPosts.findFirst({ where: eq(schema.blogPosts.id, c.req.param('id')) })
  if (!post) return c.json({ success: false, error: 'Post not found' }, 404)
  return c.json({ success: true, data: toApiPost(post) })
})

const slugTaken = (slug: string) => `Slug „${slug}“ už v tomto jazyce má jiný článek.`

app.post('/admin/blog', async (c) => {
  const values = postInput(await json(c))
  if (!values.title || !values.slug) return c.json({ success: false, error: 'Vyplňte název článku.' }, 400)
  if (values.status === 'published' && !values.publishedAt) values.publishedAt = new Date()
  try {
    const [post] = await db.insert(schema.blogPosts).values({
      ...values,
      title: values.title,
      slug: values.slug,
      author: values.author ?? c.get('admin').person,
    }).returning()
    return c.json({ success: true, data: toApiPost(post) }, 201)
  } catch (err) {
    if (isUniqueViolation(err)) return c.json({ success: false, error: slugTaken(values.slug) }, 409)
    throw err
  }
})

app.put('/admin/blog/:id', async (c) => {
  const id = c.req.param('id')
  const body = await json(c)
  const values = postInput(body)
  if ('title' in body && !values.title) return c.json({ success: false, error: 'Vyplňte název článku.' }, 400)
  const current = await db.query.blogPosts.findFirst({ where: eq(schema.blogPosts.id, id) })
  if (!current) return c.json({ success: false, error: 'Post not found' }, 404)
  if (values.status === 'published' && !current.publishedAt && !values.publishedAt) values.publishedAt = new Date()
  try {
    const [post] = await db.update(schema.blogPosts).set({ ...values, updatedAt: new Date() }).where(eq(schema.blogPosts.id, id)).returning()
    return c.json({ success: true, data: toApiPost(post) })
  } catch (err) {
    if (isUniqueViolation(err)) return c.json({ success: false, error: slugTaken(values.slug ?? current.slug) }, 409)
    throw err
  }
})

app.post('/admin/blog/:id/:action{publish|unpublish}', async (c) => {
  const id = c.req.param('id')
  const publish = c.req.param('action') === 'publish'
  const current = await db.query.blogPosts.findFirst({ where: eq(schema.blogPosts.id, id) })
  if (!current) return c.json({ success: false, error: 'Post not found' }, 404)
  const [post] = await db.update(schema.blogPosts).set({
    status: publish ? 'published' : 'draft',
    publishedAt: publish ? current.publishedAt ?? new Date() : current.publishedAt,
    updatedAt: new Date(),
  }).where(eq(schema.blogPosts.id, id)).returning()
  return c.json({ success: true, data: toApiPost(post) })
})

app.delete('/admin/blog/:id', async (c) => {
  await db.delete(schema.blogPosts).where(eq(schema.blogPosts.id, c.req.param('id')))
  return c.json({ success: true })
})

app.notFound((c) => c.json({ success: false, error: 'Not found' }, 404))

export default app
