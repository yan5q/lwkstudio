/**
 * D1 (SQLite) schema. Ids are text UUIDs from crypto.randomUUID(), JSON lives in text
 * columns (mode: 'json'), timestamps are integer milliseconds (mode: 'timestamp_ms', so
 * drizzle hands out Date objects that serialise to ISO strings in JSON responses).
 *
 * After changing this file: `npm run db:generate` writes a new SQL file into migrations/,
 * then `npm run db:migrate:local` / `db:migrate:remote` applies it with wrangler.
 */
import { relations, sql } from 'drizzle-orm'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'
import type { CaseStudyContent, OutreachDetail, OutreachLead, Owner, PersonId, ProjectEn } from '../src/lib/contract'

const id = () => text('id').primaryKey().$defaultFn(() => crypto.randomUUID())
const createdAt = () =>
  integer('created_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`).$defaultFn(() => new Date())
const updatedAt = () =>
  integer('updated_at', { mode: 'timestamp_ms' }).notNull().default(sql`(unixepoch() * 1000)`).$defaultFn(() => new Date())
const bool = (name: string) => integer(name, { mode: 'boolean' })

/* ---------- portfolio ---------- */

export const projects = sqliteTable('projects', {
  id: id(),
  slug: text('slug').notNull(),
  title: text('title').notNull(),
  category: text('category').notNull().default(''),
  description: text('description').notNull().default(''),
  imageUrl: text('image_url'),
  websiteUrl: text('website_url'),
  technologies: text('technologies', { mode: 'json' }).$type<string[]>().notNull().default(sql`'[]'`),
  aiPrompt: text('ai_prompt'),
  status: text('status', { enum: ['IN_PROGRESS', 'COMPLETED', 'ON_HOLD'] }).notNull().default('COMPLETED'),
  featured: bool('featured').notNull().default(false),
  /** Shown on the public site (together with status COMPLETED). */
  published: bool('published').notNull().default(true),
  order: integer('order').notNull().default(0),
  owner: text('owner', { enum: ['denis', 'ondrej', 'studio'] }).$type<Owner>().notNull().default('studio'),
  client: text('client').notNull().default(''),
  field: text('field').notNull().default(''),
  year: text('year').notNull().default(''),
  role: text('role').notNull().default(''),
  summary: text('summary').notNull().default(''),
  caseStudy: text('case_study', { mode: 'json' }).$type<CaseStudyContent | null>(),
  en: text('en', { mode: 'json' }).$type<ProjectEn | null>(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  uniqueIndex('projects_slug_idx').on(t.slug),
  index('projects_public_idx').on(t.status, t.published, t.order),
])

export const projectImages = sqliteTable('project_images', {
  id: id(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  imageUrl: text('image_url').notNull(),
  isPrimary: bool('is_primary').notNull().default(false),
  order: integer('order').notNull().default(0),
  createdAt: createdAt(),
}, (t) => [index('project_images_project_id_idx').on(t.projectId)])

/* ---------- blog ---------- */

export const blogPosts = sqliteTable('blog_posts', {
  id: id(),
  slug: text('slug').notNull(),
  lang: text('lang', { enum: ['cs', 'en'] }).notNull().default('cs'),
  title: text('title').notNull(),
  excerpt: text('excerpt').notNull().default(''),
  /** Markdown */
  body: text('body').notNull().default(''),
  coverImageUrl: text('cover_image_url'),
  tags: text('tags', { mode: 'json' }).$type<string[]>().notNull().default(sql`'[]'`),
  author: text('author', { enum: ['denis', 'ondrej'] }).$type<PersonId>().notNull(),
  status: text('status', { enum: ['draft', 'published'] }).notNull().default('draft'),
  publishedAt: integer('published_at', { mode: 'timestamp_ms' }),
  readingMinutes: integer('reading_minutes').notNull().default(1),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  uniqueIndex('blog_posts_slug_lang_idx').on(t.slug, t.lang),
  index('blog_posts_public_idx').on(t.lang, t.status, t.publishedAt),
])

/* ---------- admins (the two managing directors) ---------- */

export const admins = sqliteTable('admins', {
  id: id(),
  /** stored lowercased */
  email: text('email').notNull(),
  name: text('name').notNull(),
  person: text('person', { enum: ['denis', 'ondrej'] }).$type<PersonId>().notNull(),
  /** pbkdf2-sha256$<iterations>$<salt b64url>$<hash b64url> */
  passwordHash: text('password_hash').notNull(),
  /** bumped to sign the admin out everywhere (part of every session token) */
  sessionVersion: integer('session_version').notNull().default(1),
  lastLoginAt: integer('last_login_at', { mode: 'timestamp_ms' }),
  createdAt: createdAt(),
}, (t) => [uniqueIndex('admins_email_idx').on(t.email)])

/* ---------- call bookings ---------- */

// 15-minute calls booked on the site. One row per taken slot: the unique index on
// start_at is what stops two people booking the same time.
export const bookings = sqliteTable('bookings', {
  id: id(),
  startAt: integer('start_at', { mode: 'timestamp_ms' }).notNull(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  /** phone | meet */
  channel: text('channel').notNull().default('phone'),
  topic: text('topic').notNull().default(''),
  /** who takes the call: denis | ondrej | any */
  person: text('person', { enum: ['denis', 'ondrej', 'any'] }).notNull().default('any'),
  createdAt: createdAt(),
}, (t) => [uniqueIndex('bookings_start_at_idx').on(t.startAt)])

/* ---------- client zone ----------
 * A client logs in with a one-time link sent to their email and sees their projects:
 * stage, next step, milestones, invoices and shared files. Everything is created by an
 * admin; a client can only upload files. File bytes live in R2 (r2_key).
 */

export const clients = sqliteTable('clients', {
  id: id(),
  name: text('name').notNull(),
  /** stored lowercased; the login form looks clients up by it */
  email: text('email').notNull(),
  company: text('company').notNull().default(''),
  sessionVersion: integer('session_version').notNull().default(1),
  lastLoginAt: integer('last_login_at', { mode: 'timestamp_ms' }),
  createdAt: createdAt(),
}, (t) => [uniqueIndex('clients_email_idx').on(t.email)])

// One-time login links. Only a SHA-256 hash of the token is stored.
export const clientLoginTokens = sqliteTable('client_login_tokens', {
  id: id(),
  clientId: text('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  usedAt: integer('used_at', { mode: 'timestamp_ms' }),
  createdAt: createdAt(),
}, (t) => [
  uniqueIndex('client_login_tokens_hash_idx').on(t.tokenHash),
  index('client_login_tokens_client_idx').on(t.clientId),
])

export const clientProjects = sqliteTable('client_projects', {
  id: id(),
  clientId: text('client_id').notNull().references(() => clients.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  /** brief | design | build | review | live | paused */
  stage: text('stage').notNull().default('brief'),
  summary: text('summary').notNull().default(''),
  nextStep: text('next_step').notNull().default(''),
  /** who the next step waits on: me | client */
  nextStepOwner: text('next_step_owner').notNull().default('me'),
  previewUrl: text('preview_url').notNull().default(''),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [index('client_projects_client_idx').on(t.clientId)])

export const clientMilestones = sqliteTable('client_milestones', {
  id: id(),
  projectId: text('project_id').notNull().references(() => clientProjects.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  dueDate: text('due_date'), // YYYY-MM-DD
  done: bool('done').notNull().default(false),
  order: integer('order').notNull().default(0),
  createdAt: createdAt(),
}, (t) => [index('client_milestones_project_idx').on(t.projectId)])

export const clientInvoices = sqliteTable('client_invoices', {
  id: id(),
  projectId: text('project_id').notNull().references(() => clientProjects.id, { onDelete: 'cascade' }),
  number: text('number').notNull(),
  label: text('label').notNull().default(''),
  amountHal: integer('amount_hal').notNull(), // haléře (1 Kč = 100)
  issuedOn: text('issued_on').notNull(), // YYYY-MM-DD
  dueOn: text('due_on'), // YYYY-MM-DD
  /** unpaid | paid | cancelled */
  status: text('status').notNull().default('unpaid'),
  url: text('url').notNull().default(''),
  /** optional uploaded PDF (client_files row) */
  fileId: text('file_id'),
  createdAt: createdAt(),
}, (t) => [index('client_invoices_project_idx').on(t.projectId)])

// Shared materials: an uploaded file (r2Key) or just a link (url).
export const clientFiles = sqliteTable('client_files', {
  id: id(),
  projectId: text('project_id').notNull().references(() => clientProjects.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  url: text('url').notNull().default(''),
  /** R2 object key in the IMAGES bucket (under files/), never served inline */
  r2Key: text('r2_key'),
  mimeType: text('mime_type').notNull().default(''),
  size: integer('size').notNull().default(0),
  /** admin | client */
  uploadedBy: text('uploaded_by').notNull().default('admin'),
  /** invoice PDFs are listed under their invoice, not with the materials */
  hidden: bool('hidden').notNull().default(false),
  createdAt: createdAt(),
}, (t) => [index('client_files_project_idx').on(t.projectId)])

/* ---------- infrastructure ---------- */

// Fixed-window rate limit counters, shared by every Worker isolate.
export const rateLimits = sqliteTable('rate_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull(),
  resetAt: integer('reset_at').notNull(),
})

// Web audit results for an hour: by URL (a refresh is free) and by id (email them later).
export const auditResults = sqliteTable('audit_results', {
  id: text('id').primaryKey(),
  url: text('url').notNull(),
  /** false when Google PageSpeed failed: such a run is not reused by URL */
  lighthouse: bool('lighthouse').notNull().default(false),
  result: text('result', { mode: 'json' }).notNull(),
  createdAt: integer('created_at').notNull(),
}, (t) => [index('audit_results_url_idx').on(t.url, t.createdAt)])

// Every email the site sends. With MAIL_DRIVER=outbox (the default, local) this is the only
// place they go; the admin's Outbox tab reads it. Other drivers record the send result too.
export const mailOutbox = sqliteTable('mail_outbox', {
  id: id(),
  to: text('to').notNull(),
  subject: text('subject').notNull(),
  text: text('text').notNull().default(''),
  html: text('html').notNull().default(''),
  replyTo: text('reply_to'),
  /** [{ filename, contentType, size }] (bytes are not kept) */
  attachments: text('attachments', { mode: 'json' }).$type<{ filename: string; contentType: string; size: number }[]>(),
  /** outbox (stored only) | sent | failed */
  status: text('status').notNull().default('outbox'),
  error: text('error'),
  createdAt: createdAt(),
}, (t) => [index('mail_outbox_created_idx').on(t.createdAt)])

/* ---------- outreach dashboard ---------- */

// A read-only copy of the outreach engine's leads, pushed by its hourly run to
// POST /api/outreach/sync. api/lib/outreach.ts also creates these tables when they are missing.
export const outreachLeads = sqliteTable('outreach_leads', {
  slug: text('slug').primaryKey(),
  /** what the list shows (OutreachLead) */
  summary: text('summary', { mode: 'json' }).$type<OutreachLead>().notNull(),
  /** the last e-mail, replies and history (OutreachDetail) */
  detail: text('detail', { mode: 'json' }).$type<OutreachDetail>().notNull(),
  /** the sync that last contained this lead; older ones are deleted */
  syncId: text('sync_id').notNull(),
})

export const outreachRuns = sqliteTable('outreach_runs', {
  id: id(),
  note: text('note').notNull(),
  createdAt: createdAt(),
}, (t) => [index('outreach_runs_created_idx').on(t.createdAt)])

/** token_hash, token_created, last_sync, mailbox */
export const outreachMeta = sqliteTable('outreach_meta', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
})

/* ---------- relations ---------- */

export const projectsRelations = relations(projects, ({ many }) => ({
  images: many(projectImages),
}))

export const projectImagesRelations = relations(projectImages, ({ one }) => ({
  project: one(projects, { fields: [projectImages.projectId], references: [projects.id] }),
}))

export const clientsRelations = relations(clients, ({ many }) => ({
  projects: many(clientProjects),
}))

export const clientProjectsRelations = relations(clientProjects, ({ one, many }) => ({
  client: one(clients, { fields: [clientProjects.clientId], references: [clients.id] }),
  milestones: many(clientMilestones),
  invoices: many(clientInvoices),
  files: many(clientFiles),
}))

export const clientMilestonesRelations = relations(clientMilestones, ({ one }) => ({
  project: one(clientProjects, { fields: [clientMilestones.projectId], references: [clientProjects.id] }),
}))

export const clientInvoicesRelations = relations(clientInvoices, ({ one }) => ({
  project: one(clientProjects, { fields: [clientInvoices.projectId], references: [clientProjects.id] }),
}))

export const clientFilesRelations = relations(clientFiles, ({ one }) => ({
  project: one(clientProjects, { fields: [clientFiles.projectId], references: [clientProjects.id] }),
}))

/* ---------- types ---------- */

export type Project = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
export type ProjectImage = typeof projectImages.$inferSelect
export type BlogPost = typeof blogPosts.$inferSelect
export type Admin = typeof admins.$inferSelect
export type Booking = typeof bookings.$inferSelect
export type Client = typeof clients.$inferSelect
export type ClientProject = typeof clientProjects.$inferSelect
export type ClientMilestone = typeof clientMilestones.$inferSelect
export type ClientInvoice = typeof clientInvoices.$inferSelect
export type ClientFile = typeof clientFiles.$inferSelect
export type MailOutbox = typeof mailOutbox.$inferSelect
