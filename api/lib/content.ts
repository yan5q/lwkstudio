import type { ApiBlogPost, ApiProject, CaseStudyContent, Lang, Owner, PersonId, ProjectEn } from '../../src/lib/contract'
import type { schema } from './db'

// Shaping DB rows into the API contract (src/lib/contract.ts) and cleaning admin input.

export const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const strList = (v: unknown, maxItems: number, maxLen: number): string[] =>
  Array.isArray(v) ? v.map((x) => str(x, maxLen)).filter(Boolean).slice(0, maxItems) : []

/** URL-safe slug, Czech diacritics stripped: "Žluťoučký kůň" -> "zlutoucky-kun". */
export const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100)

const iso = (d: Date | null | undefined) => (d ? d.toISOString() : null)

/* ---------- projects ---------- */

export type ProjectRow = schema.Project & { images: schema.ProjectImage[] }

export const toApiProject = (p: ProjectRow): ApiProject & { images: { url: string; imageUrl: string; isPrimary: boolean; order: number }[] } => {
  const images = [...p.images].sort((a, b) => a.order - b.order)
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    description: p.description,
    imageUrl: p.imageUrl ?? images.find((i) => i.isPrimary)?.imageUrl ?? images[0]?.imageUrl ?? null,
    // `imageUrl`, `isPrimary` and `order` are extra (older components read imageUrl)
    images: images.map((i) => ({ url: i.imageUrl, imageUrl: i.imageUrl, isPrimary: i.isPrimary, order: i.order })),
    websiteUrl: p.websiteUrl,
    technologies: p.technologies ?? [],
    featured: p.featured,
    status: p.status,
    order: p.order,
    owner: p.owner,
    client: p.client,
    field: p.field,
    year: p.year,
    role: p.role,
    summary: p.summary,
    caseStudy: p.caseStudy ?? null,
    en: p.en ?? null,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }
}

/** Admin view: the public shape plus the admin-only fields. */
export const toAdminProject = (p: ProjectRow) => ({ ...toApiProject(p), published: p.published, aiPrompt: p.aiPrompt })

const cleanCaseStudy = (v: unknown, partial: boolean): Partial<CaseStudyContent> | null => {
  if (!v || typeof v !== 'object') return null
  const o = v as Record<string, unknown>
  const out: Partial<CaseStudyContent> = {}
  if (!partial || 'problem' in o) out.problem = strList(o.problem, 20, 3000)
  if (!partial || 'built' in o) {
    out.built = Array.isArray(o.built)
      ? o.built.map((b) => ({ title: str(b?.title, 200), text: str(b?.text, 3000) })).filter((b) => b.title || b.text).slice(0, 30)
      : []
  }
  if (!partial || 'how' in o) out.how = str(o.how, 5000)
  if (!partial || 'results' in o) {
    out.results = Array.isArray(o.results)
      ? o.results.map((r) => ({ value: str(r?.value, 100), label: str(r?.label, 500) })).filter((r) => r.value || r.label).slice(0, 12)
      : []
  }
  const note = str(o.note, 2000)
  if (note) out.note = note
  if (o.quote && typeof o.quote === 'object') {
    const q = o.quote as Record<string, unknown>
    const quote = { text: str(q.text, 2000), name: str(q.name, 200), role: str(q.role, 200) }
    if (quote.text) out.quote = quote
  }
  const empty = !out.problem?.length && !out.built?.length && !out.how && !out.results?.length && !out.note && !out.quote
  return empty ? null : out
}

const cleanEn = (v: unknown): ProjectEn | null => {
  if (!v || typeof v !== 'object') return null
  const o = v as Record<string, unknown>
  const out: ProjectEn = {}
  for (const [k, max] of [['title', 255], ['category', 100], ['description', 5000], ['summary', 1000], ['field', 200], ['role', 300]] as const) {
    const s = str(o[k], max)
    if (s) out[k] = s
  }
  const cs = cleanCaseStudy(o.caseStudy, true)
  if (cs) out.caseStudy = cs
  return Object.keys(out).length ? out : null
}

const OWNERS: Owner[] = ['denis', 'ondrej', 'studio']
const STATUSES = ['IN_PROGRESS', 'COMPLETED', 'ON_HOLD'] as const

export interface IncomingImage { url?: string; imageUrl?: string; isPrimary?: boolean; order?: number }

/** Clean admin input for a project. `partial` keeps only the fields that were sent (PUT may send all). */
export const projectInput = (b: Record<string, unknown>) => {
  const title = str(b.title, 255)
  const has = (k: string) => k in b
  const out: Partial<typeof schema.projects.$inferInsert> = {}
  if (has('title')) out.title = title
  if (has('slug') || has('title')) out.slug = slugify(str(b.slug, 120) || title)
  if (has('category')) out.category = str(b.category, 100)
  if (has('description')) out.description = str(b.description, 10000)
  if (has('websiteUrl')) out.websiteUrl = str(b.websiteUrl, 500) || null
  if (has('technologies')) {
    out.technologies = typeof b.technologies === 'string'
      ? b.technologies.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 40)
      : strList(b.technologies, 40, 60)
  }
  if (has('aiPrompt')) out.aiPrompt = str(b.aiPrompt, 10000) || null
  if (has('status')) out.status = (STATUSES as readonly string[]).includes(b.status as string) ? (b.status as typeof STATUSES[number]) : 'COMPLETED'
  if (has('featured')) out.featured = b.featured === true
  if (has('published')) out.published = b.published !== false
  if (has('order')) out.order = Number.isFinite(Number(b.order)) ? Math.trunc(Number(b.order)) : 0
  if (has('owner')) out.owner = OWNERS.includes(b.owner as Owner) ? (b.owner as Owner) : 'studio'
  for (const [k, max] of [['client', 200], ['field', 200], ['year', 20], ['role', 300], ['summary', 1000]] as const) {
    if (has(k)) out[k] = str(b[k], max)
  }
  if (has('caseStudy')) out.caseStudy = cleanCaseStudy(b.caseStudy, false) as CaseStudyContent | null
  if (has('en')) out.en = cleanEn(b.en)
  const images = Array.isArray(b.images)
    ? (b.images as IncomingImage[])
        .map((img, idx) => ({ url: str(img?.url ?? img?.imageUrl, 500), isPrimary: img?.isPrimary === true, order: Number.isInteger(img?.order) ? (img.order as number) : idx }))
        .filter((i) => i.url)
        .slice(0, 40)
    : null
  if (images) {
    if (images.length && !images.some((i) => i.isPrimary)) images[0].isPrimary = true
    out.imageUrl = images.find((i) => i.isPrimary)?.url ?? null
  }
  return { values: out, images }
}

/* ---------- blog ---------- */

/** Words in a markdown body, ignoring code fences, link targets and markup. */
export const readingMinutes = (body: string) => {
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|-]/g, ' ')
  const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length
  return Math.max(1, Math.round(words / 200))
}

export const toApiPost = (p: schema.BlogPost): ApiBlogPost => ({
  id: p.id,
  slug: p.slug,
  lang: p.lang,
  title: p.title,
  excerpt: p.excerpt,
  body: p.body,
  coverImageUrl: p.coverImageUrl,
  tags: p.tags ?? [],
  author: p.author,
  status: p.status,
  publishedAt: iso(p.publishedAt),
  readingMinutes: p.readingMinutes,
  createdAt: p.createdAt.toISOString(),
  updatedAt: p.updatedAt.toISOString(),
})

export const parseLang = (v: unknown): Lang => (v === 'en' ? 'en' : 'cs')
const PEOPLE: PersonId[] = ['denis', 'ondrej']

/** Clean admin input for a blog post; only the fields that were sent. */
export const postInput = (b: Record<string, unknown>) => {
  const has = (k: string) => k in b
  const out: Partial<typeof schema.blogPosts.$inferInsert> = {}
  const title = str(b.title, 300)
  if (has('title')) out.title = title
  if (has('slug') || has('title')) out.slug = slugify(str(b.slug, 160) || title)
  if (has('lang')) out.lang = parseLang(b.lang)
  if (has('excerpt')) out.excerpt = str(b.excerpt, 1000)
  if (has('body')) {
    out.body = typeof b.body === 'string' ? b.body.slice(0, 200_000) : ''
    out.readingMinutes = readingMinutes(out.body)
  }
  if (has('coverImageUrl')) out.coverImageUrl = str(b.coverImageUrl, 500) || null
  if (has('tags')) {
    out.tags = typeof b.tags === 'string'
      ? b.tags.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 20)
      : strList(b.tags, 20, 60)
  }
  if (has('author') && PEOPLE.includes(b.author as PersonId)) out.author = b.author as PersonId
  if (has('status')) out.status = b.status === 'published' ? 'published' : 'draft'
  if (has('publishedAt')) {
    const d = typeof b.publishedAt === 'string' && b.publishedAt ? new Date(b.publishedAt) : null
    out.publishedAt = d && !Number.isNaN(d.getTime()) ? d : null
  }
  return out
}
