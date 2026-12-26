import { Hono } from 'hono'
import { and, eq, or } from 'drizzle-orm'
import api from './app'
import { db, schema } from './lib/db'
import { SITE, withPageMeta, type PageMeta } from './lib/pageMeta'

// The Worker: /api/* goes to the Hono API, HTML page loads get index.html with that page's
// head tags (pageMeta), everything else is a static file from ./dist (ASSETS binding).
// wrangler.jsonc runs this Worker first for every path except the hashed /assets/* bundle.

const app = new Hono<{ Bindings: Env }>()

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

// Static legal pages (public/*.html). Cloudflare redirects /x.html to /x, so the short address
// has to go to the static file too, otherwise the React app answers with an empty page.
const LEGAL_PAGES = ['/zasady-ochrany-osobnich-udaju', '/obchodni-podminky', '/zasady-pouzivani-cookies', '/gdpr-informace']

const isPageRequest = (req: Request, pathname: string) =>
  (req.method === 'GET' || req.method === 'HEAD') &&
  !/\.[a-z0-9]{1,8}$/i.test(pathname) &&
  // link previews (Facebook, WhatsApp, Slack) ask for */* or send no Accept at all
  /text\/html|\*\/\*/.test(req.headers.get('accept') || '*/*')

const clip = (s: string, n = 200) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)

/** Head tags for pages whose text lives in D1: a blog post or a project case study. */
const dynamicMeta = async (pathname: string): Promise<PageMeta | null> => {
  const clean = pathname.replace(/\/+$/, '')
  const blog = clean.match(/^(\/en)?\/blog\/([^/]+)$/)
  if (blog) {
    const lang = blog[1] ? 'en' : 'cs'
    const post = await db.query.blogPosts.findFirst({
      where: and(eq(schema.blogPosts.slug, decodeURIComponent(blog[2])), eq(schema.blogPosts.lang, lang), eq(schema.blogPosts.status, 'published')),
    })
    if (!post) return null
    return {
      path: clean,
      title: `${post.title} | Lowkey Studio`,
      description: clip(post.excerpt || post.body.replace(/[#>*_`[\]()!-]/g, ' ').replace(/\s+/g, ' ').trim()),
      ogImage: post.coverImageUrl || '/og/home.jpg',
      h1: post.title,
      type: 'article',
      jsonLd: [{
        '@type': 'BlogPosting',
        headline: post.title,
        datePublished: post.publishedAt?.toISOString(),
        dateModified: post.updatedAt.toISOString(),
        inLanguage: lang,
        author: { '@type': 'Person', name: post.author === 'denis' ? 'Denis Řezníček' : 'Ondřej Jansa' },
        publisher: { '@type': 'Organization', name: 'Lowkey Studio', url: SITE },
        mainEntityOfPage: `${SITE}${clean}`,
        ...(post.coverImageUrl ? { image: post.coverImageUrl.startsWith('http') ? post.coverImageUrl : `${SITE}${post.coverImageUrl}` } : {}),
      }],
    }
  }
  const project = clean.match(/^(\/en)?\/project\/([^/]+)$/)
  if (project) {
    const key = decodeURIComponent(project[2])
    const p = await db.query.projects.findFirst({
      where: and(or(eq(schema.projects.id, key), eq(schema.projects.slug, key)), eq(schema.projects.published, true)),
    })
    if (!p) return null
    const en = project[1] ? p.en ?? {} : {}
    const title = en.title || p.title
    return {
      path: clean,
      title: `${title} | Lowkey Studio`,
      description: clip(en.summary || p.summary || en.description || p.description),
      ogImage: p.imageUrl || '/og/home.jpg',
      h1: title,
    }
  }
  return null
}

app.on(['GET', 'HEAD'], '*', async (c) => {
  const url = new URL(c.req.url)
  if (LEGAL_PAGES.includes(url.pathname) || !isPageRequest(c.req.raw, url.pathname)) return c.env.ASSETS.fetch(c.req.raw)
  const index = await c.env.ASSETS.fetch(new Request(new URL('/', url), { headers: { accept: 'text/html' } }))
  if (!index.ok) return index
  const dynamic = await dynamicMeta(url.pathname).catch((err) => {
    console.error('Page meta lookup failed:', err)
    return null
  })
  let html = withPageMeta(await index.text(), url.pathname, dynamic)
  // the admin, the client zone and the thank-you page stay out of search results
  if (/^\/(admin|klient|dekujeme)(\/|$)/.test(url.pathname)) {
    html = html.replace(/<meta name="robots" content="[^"]*"\s*\/?>/, '<meta name="robots" content="noindex, nofollow" />')
  }
  return c.html(html, 200, { 'Cache-Control': 'public, max-age=0, must-revalidate' })
})

export default app
