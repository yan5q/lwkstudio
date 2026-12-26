import { Hono } from 'hono'
import type { ApiBlogPost, Lang } from '../src/lib/contract'
import { industryBySlug, routeMeta } from '../src/data/pages'
import { demos } from '../src/data/demos'
import { personById } from '../src/data/site'
import { alternatesFor, langOfPath } from '../src/lib/langPaths'
import { sortWork, toWork, type RawProject, type Work } from '../src/lib/projects'
import api from './app'
import { ORG_ID, SITE, abs, cleanPath, personId, staticMetaFor, withPageMeta, type PageMeta } from './lib/pageMeta'
import { esc, postHtml, postsHtml, projectHtml, projectsHtml, textOf } from './lib/serverHtml'

// The Worker: /api/* goes to the Hono API. A page load gets index.html with that page's head
// tags (pageMeta) and its finished text (dist/_pre, written by scripts/prerender.mjs, plus
// projects and posts from D1), so it reads the same with and without JavaScript. Everything
// else is a static file from ./dist (ASSETS binding).
// wrangler.jsonc runs this Worker first for every path except the hashed /assets/* bundle.

type AppEnv = { Bindings: Env }
const app = new Hono<AppEnv>()

// www.lwkstudio.com -> lwkstudio.com
app.use('*', async (c, next) => {
  const url = new URL(c.req.url)
  if (url.hostname === 'www.lwkstudio.com' || c.req.header('host') === 'www.lwkstudio.com') {
    return c.redirect(`https://lwkstudio.com${url.pathname}${url.search}`, 301)
  }
  await next()
})

app.route('/', api)
app.all('/api/*', (c) => c.json({ success: false, error: 'Not found' }, 404))

/* ---------- data ---------- */

/** Ask the site's own API, without a network round trip. null when there is nothing or it fails. */
const ask = async <T>(path: string): Promise<{ status: number; data: T | null }> => {
  try {
    const res = await api.request(path)
    if (!res.ok) return { status: res.status, data: null }
    return { status: 200, data: ((await res.json()) as { data?: T }).data ?? null }
  } catch (err) {
    console.error(`Page data ${path} failed:`, err)
    return { status: 500, data: null }
  }
}

const allWork = async (lang: Lang): Promise<Work[]> =>
  sortWork(((await ask<RawProject[]>('/api/projects')).data ?? []).map((p) => toWork(p, lang)))
const allPosts = async (lang: Lang) => (await ask<ApiBlogPost[]>(`/api/blog?lang=${lang}`)).data ?? []

/* ---------- pages ---------- */

const LEGAL = ['/obchodni-podminky', '/zasady-ochrany-osobnich-udaju', '/zasady-pouzivani-cookies', '/gdpr-informace']
/** Old addresses inside the site and where they live now. */
const MOVED: Record<string, string> = {
  '/poptavka/web': '/poptavka?typ=web',
  '/poptavka/app': '/poptavka?typ=app',
  '/poptavka/custom': '/poptavka?typ=system',
  '/en/cenik': '/en/services',
}
/** The admin and the client zone: they work, but stay out of search results. */
const PRIVATE = ['/admin', '/admin/login', '/klient', '/klient/prihlaseni']
/** Pages that read their own query parameters; React renders those itself instead of taking over the ready HTML. */
const OWN_QUERY = /[?&](typ|obor|kdo|topic|person)=/

const clip = (s: string, n = 155) => {
  if (s.length <= n) return s
  const cut = s.slice(0, n - 1)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), n - 30)).replace(/[\s,.;:–-]+$/, '')}…`
}

interface Page {
  meta: PageMeta
  /** file in dist/_pre with the page's ready HTML */
  pre?: string
  status?: 200 | 404
  slots?: Record<string, string>
  /** replaces __slug__ in the ready HTML */
  slug?: string
}

const notFound = (path: string): Page => {
  const en = langOfPath(path) === 'en'
  return {
    status: 404,
    pre: en ? 'en~404' : '404',
    meta: {
      path,
      title: en ? "We don't have this page | Lowkey Studio" : 'Tuhle stránku tu nemáme | Lowkey Studio',
      description: en ? 'The page may have moved, or there is a typo in the address.' : 'Stránka se možná přestěhovala, nebo je v adrese překlep.',
      ogImage: '/og/home.png',
      noindex: true,
    },
  }
}

const decode = (s: string) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

const preName = (path: string) => (path === '/' ? 'home' : path.slice(1).replaceAll('/', '~'))

const projectPage = async (path: string, key: string): Promise<Page | string> => {
  const lang = langOfPath(path)
  const base = lang === 'en' ? '/en/project/' : '/project/'
  const { status, data } = await ask<RawProject>(`/api/projects/${encodeURIComponent(key)}`)
  if (!data) {
    if (status === 404) return notFound(path)
    // the database is briefly down: let the app try again in the browser
    return { meta: { path, title: 'Projekt | Lowkey Studio', description: '', ogImage: '/og/home.png', noindex: true } }
  }
  const w = toWork(data, lang)
  // one address per project: the id leads to the slug
  if (w.key !== key) return `${base}${encodeURIComponent(w.key)}`
  const url = `${SITE}${path}`
  return {
    pre: `${lang === 'en' ? 'en~' : ''}project~__slug__`,
    slug: w.key,
    slots: { project: projectHtml(w, lang) },
    meta: {
      path,
      title: `${w.name} – ${lang === 'en' ? 'Case study' : 'Případová studie'} | Lowkey Studio`,
      description: clip(w.summary || w.description),
      ogImage: w.image || '/og/home.png',
      type: 'article',
      jsonLd: [
        {
          '@type': 'CreativeWork',
          '@id': `${url}#work`,
          name: w.name,
          headline: w.title,
          description: w.summary,
          url,
          inLanguage: lang,
          ...(w.image ? { image: abs(w.image) } : {}),
          ...(w.websiteUrl ? { sameAs: w.websiteUrl } : {}),
          creator: { '@id': w.owner === 'studio' ? ORG_ID : personId(w.owner) },
          dateModified: data.updatedAt,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: lang === 'en' ? 'Work' : 'Projekty', item: `${SITE}${lang === 'en' ? '/en' : ''}/projects` },
            { '@type': 'ListItem', position: 2, name: w.name, item: url },
          ],
        },
      ],
    },
  }
}

const postPage = async (path: string, slug: string): Promise<Page> => {
  const lang = langOfPath(path)
  const [{ status, data: post }, twin] = await Promise.all([
    ask<ApiBlogPost>(`/api/blog/${encodeURIComponent(slug)}?lang=${lang}`),
    ask<ApiBlogPost>(`/api/blog/${encodeURIComponent(slug)}?lang=${lang === 'en' ? 'cs' : 'en'}`),
  ])
  if (!post) {
    if (status === 404) return notFound(path)
    return { meta: { path, title: 'Blog | Lowkey Studio', description: '', ogImage: '/og/home.png', noindex: true } }
  }
  return {
    pre: `${lang === 'en' ? 'en~' : ''}blog~__slug__`,
    slug,
    slots: { post: postHtml(post, lang) },
    meta: {
      path,
      title: `${post.title} | Lowkey Studio`,
      description: clip(post.excerpt || textOf(post.body ?? '')),
      ogImage: post.coverImageUrl || '/og/home.png',
      type: 'article',
      alternates: !!twin.data,
      jsonLd: [{
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt || undefined,
        datePublished: post.publishedAt ?? post.createdAt,
        dateModified: post.updatedAt,
        inLanguage: lang,
        author: { '@type': 'Person', '@id': personId(post.author), name: personById(post.author).name, url: personById(post.author).site.href },
        publisher: { '@id': ORG_ID },
        mainEntityOfPage: `${SITE}${path}`,
        ...(post.coverImageUrl ? { image: abs(post.coverImageUrl) } : {}),
      }],
    },
  }
}

/** The page at a path, or the address it moved to. */
const pageFor = async (path: string): Promise<Page | string> => {
  if (MOVED[path]) return MOVED[path]
  if (PRIVATE.includes(path)) {
    return { meta: { path, title: path.startsWith('/klient') ? 'Klientská zóna | Lowkey Studio' : 'Administrace | Lowkey Studio', description: '', ogImage: '/og/home.png', noindex: true } }
  }
  const project = path.match(/^(?:\/en)?\/project\/([^/]+)$/)
  if (project) return projectPage(path, decode(project[1]))
  const post = path.match(/^(?:\/en)?\/blog\/([^/]+)$/)
  if (post) return postPage(path, decode(post[1]))
  const demo = path.match(/^\/ukazky\/([^/]+)$/) && demos.find((d) => `/ukazky/${d.slug}` === path)
  if (demo) {
    const ind = industryBySlug(demo.slug)
    return {
      meta: {
        path,
        title: `Ukázka: ${demo.kind} | Lowkey Studio`,
        description: `Klikací ukázka webu pro obor ${ind?.name ?? ''}. ${demo.business} je smyšlená firma, ukázka slouží jen jako představa výsledku.`,
        ogImage: `/og/obory-${demo.slug}.png`,
        noindex: true,
      },
    }
  }
  const meta = staticMetaFor(path)
  if (!meta) return notFound(path)
  const lang = langOfPath(path)
  const page: Page = { meta, pre: preName(path) }
  if (/^(\/en)?(\/projects)?$/.test(path === '/' ? '' : path)) page.slots = { projects: projectsHtml(await allWork(lang), lang) }
  if (/^(\/en)?\/blog$/.test(path)) {
    const posts = await allPosts(lang)
    page.slots = { posts: posts.length ? postsHtml(posts, lang) : '' }
    if (!posts.length) page.meta = { ...meta, noindex: true }
  }
  return page
}

/* ---------- sitemap ---------- */

app.get('/sitemap.xml', async (c) => {
  const [work, csPosts, enPosts] = await Promise.all([ask<RawProject[]>('/api/projects'), allPosts('cs'), allPosts('en')])
  const has = (list: ApiBlogPost[], slug: string) => list.some((p) => p.slug === slug)
  const urls: { path: string; lastmod?: string; alternates?: boolean }[] = [
    ...routeMeta
      .filter((m) => (m.path === '/blog' ? csPosts.length : m.path === '/en/blog' ? enPosts.length : true))
      .map((m) => ({ path: m.path, alternates: !/\/blog$/.test(m.path) || (csPosts.length > 0 && enPosts.length > 0) })),
    ...(work.data ?? []).flatMap((p) => {
      const key = encodeURIComponent(p.slug || p.id)
      return [`/project/${key}`, `/en/project/${key}`].map((path) => ({ path, lastmod: p.updatedAt }))
    }),
    ...csPosts.map((p) => ({ path: `/blog/${p.slug}`, lastmod: p.updatedAt, alternates: has(enPosts, p.slug) })),
    ...enPosts.map((p) => ({ path: `/en/blog/${p.slug}`, lastmod: p.updatedAt, alternates: has(csPosts, p.slug) })),
    ...LEGAL.map((path) => ({ path })),
  ]
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
    .map((u) => `  <url>\n    <loc>${esc(SITE + u.path)}</loc>\n${u.lastmod ? `    <lastmod>${u.lastmod.slice(0, 10)}</lastmod>\n` : ''}${(u.alternates === false ? [] : alternatesFor(u.path))
      .map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${esc(SITE + a.path)}" />\n`).join('')}  </url>`)
    .join('\n')}
</urlset>
`
  // an incomplete list (database down) must not replace the good one in Google
  return c.body(xml, work.data ? 200 : 503, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' })
})

/* ---------- everything else ---------- */

const file = (env: Env, url: URL, path: string) => env.ASSETS.fetch(new Request(new URL(path, url)))

app.on(['GET', 'HEAD'], '*', async (c) => {
  const url = new URL(c.req.url)
  const path = cleanPath(url.pathname)

  if (path.startsWith('/_pre')) return c.text('Not found', 404)
  // /index.html and the legal pages' old .html addresses
  if (path === '/index.html') return c.redirect(`/${url.search}`, 301)
  const legal = LEGAL.find((l) => path === l || path === `${l}.html`)
  // a missing file is a 404, not the app
  if (!legal && /\.[a-z0-9]{1,8}$/i.test(path)) return c.env.ASSETS.fetch(c.req.raw)
  if (legal && path !== legal) return c.redirect(legal, 301)
  if (path !== url.pathname) return c.redirect(`${path.replace(/^\/+/, '/')}${url.search}`, 301)
  if (legal) return file(c.env, url, legal)

  const page = await pageFor(path)
  if (typeof page === 'string') return c.redirect(page, 301)

  const [index, pre, posts] = await Promise.all([
    file(c.env, url, '/'),
    page.pre ? file(c.env, url, `/_pre/${page.pre}.txt`) : null,
    allPosts(langOfPath(path)),
  ])
  if (!index.ok) return index
  let html = withPageMeta(await index.text(), page.meta)
  if (!posts.length) html = html.replace('<html ', '<html data-blog="empty" ')
  if (pre?.ok) {
    let body = await pre.text()
    if (page.slug) body = body.replaceAll('__slug__', esc(encodeURIComponent(page.slug)))
    body = body.replace(/<!--slot:([a-z]+)-->/g, (_, name: string) => page.slots?.[name] ?? '')
    // the 404 page and pages with their own query parameters are rendered again in the browser
    const ready = page.status !== 404 && !OWN_QUERY.test(url.search)
    html = html
      .replace('<html ', '<html data-server ')
      .replace('<div id="root"></div>', () => `<div id="root"${ready ? ' data-hydrate' : ''}>${body}</div>`)
  } else if (!page.meta.noindex) {
    // no pre-rendered file (a build without the prerender step): at least the H1 and description
    html = html.replace('<div id="root"></div>', () => `<div id="root"><main><h1>${esc(page.meta.h1 ?? page.meta.title)}</h1><p>${esc(page.meta.description)}</p></main></div>`)
  }
  return c.html(html, page.status ?? 200, { 'Cache-Control': 'public, max-age=0, must-revalidate' })
})

export default app
