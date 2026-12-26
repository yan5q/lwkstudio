import { metaForPath, SITE_URL as DATA_SITE_URL } from '../../src/data/pages'
import { alternatesFor, langOfPath } from '../../src/lib/langPaths'

// Puts each page's own <title>, description, preview tags, canonical URL, hreflang links,
// structured data and H1 into index.html before it is served, so link previews, crawlers
// and audits that do not run JavaScript see the right page.
//
// Static pages come from src/data/pages.ts (shared with the browser). This file adds the
// blog entries, rebrands anything still carrying the old personal-site name, and takes a
// `dynamic` entry for pages whose text lives in D1 (a blog post, a project).

export const SITE = 'https://lwkstudio.com'
const BRAND = 'Lowkey Studio'

export interface PageMeta {
  path: string
  title: string
  description: string
  ogImage: string
  h1?: string
  jsonLd?: object[]
  /** og:type, default "website" */
  type?: 'website' | 'article'
}

const studio = { '@type': 'Organization', name: BRAND, url: SITE }

const ownEntries: PageMeta[] = [
  {
    path: '/blog',
    title: `Blog | ${BRAND}`,
    description: 'Poznámky Denise Řezníčka a Ondřeje Jansy z Lowkey Studio: jak stavíme weby, aplikace a automatizace pro malé firmy a co jsme se při tom naučili.',
    ogImage: '/og/blog.jpg',
    h1: 'Blog',
    jsonLd: [{ '@type': 'Blog', name: `Blog ${BRAND}`, url: `${SITE}/blog`, inLanguage: 'cs', publisher: studio }],
  },
  {
    path: '/en/blog',
    title: `Blog | ${BRAND}`,
    description: 'Notes from Denis Řezníček and Ondřej Jansa of Lowkey Studio, a two-person web studio in Prague: how we build websites, apps and automations for small businesses.',
    ogImage: '/og/en-blog.jpg',
    h1: 'Blog',
    jsonLd: [{ '@type': 'Blog', name: `${BRAND} blog`, url: `${SITE}/en/blog`, inLanguage: 'en', publisher: studio }],
  },
]

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// The shared page data may still name the old personal site; serve the studio's name and domain.
const oldOrigins = [DATA_SITE_URL, DATA_SITE_URL.replace('://www.', '://'), 'https://reznicek.xyz', 'https://www.reznicek.xyz']
const rebrandText = (s: string) => s.replace(/Denis Řezníček(?= \||$)/g, BRAND).replace(/reznicek\.xyz/g, 'lwkstudio.com')
const rebrandJson = (s: string) => oldOrigins.reduce((out, o) => out.split(o).join(SITE), s)

/** The static entry for a path (blog entries here first, then src/data/pages.ts), rebranded. */
export const staticMetaFor = (pathname: string): PageMeta | undefined => {
  const clean = pathname.replace(/\/+$/, '') || '/'
  const own = ownEntries.find((m) => m.path === clean)
  if (own) return own
  const m = metaForPath(clean)
  if (!m) return undefined
  return {
    path: m.path,
    title: rebrandText(m.title),
    description: rebrandText(m.description),
    ogImage: m.ogImage,
    h1: m.h1,
    jsonLd: m.jsonLd?.map((o) => JSON.parse(rebrandJson(JSON.stringify(o))) as object),
  }
}

const abs = (url: string) => (/^https?:\/\//.test(url) ? url : `${SITE}${url.startsWith('/') ? '' : '/'}${url}`)

/** Swap the home page's head tags in index.html for the requested page's own. */
export function withPageMeta(html: string, pathname: string, dynamic?: PageMeta | null): string {
  const lang = langOfPath(pathname)
  const found = dynamic ?? staticMetaFor(pathname)
  // English pages without their own entry still get English head tags and lang.
  const fallbackEn = lang === 'en' ? staticMetaFor('/en') : undefined
  const m = found ?? (fallbackEn ? { ...fallbackEn, path: pathname.replace(/\/+$/, ''), h1: undefined, jsonLd: undefined } : undefined)
  if (!m) return html
  const url = `${SITE}${m.path === '/' ? '/' : m.path}`
  const image = abs(m.ogImage)
  const setMeta = (out: string, attr: 'name' | 'property', key: string, value: string) => {
    const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`)
    const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`
    return re.test(out) ? out.replace(re, tag) : out.replace('</head>', `    ${tag}\n  </head>`)
  }
  let out = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(m.title)}</title>`)
  out = setMeta(out, 'name', 'description', m.description)
  out = setMeta(out, 'property', 'og:type', m.type ?? 'website')
  out = setMeta(out, 'property', 'og:title', m.title)
  out = setMeta(out, 'property', 'og:description', m.description)
  out = setMeta(out, 'property', 'og:url', url)
  out = setMeta(out, 'property', 'og:image', image)
  out = setMeta(out, 'name', 'twitter:title', m.title)
  out = setMeta(out, 'name', 'twitter:description', m.description)
  out = setMeta(out, 'name', 'twitter:url', url)
  out = setMeta(out, 'name', 'twitter:image', image)
  out = out.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`)
  if (lang === 'en') {
    out = out.replace('<html lang="cs">', '<html lang="en">')
    out = setMeta(out, 'property', 'og:locale', 'en_US')
    out = out.replace(/<meta name="keywords" content="[^"]*"\s*\/?>\n?\s*/, '')
  }
  const alternates = alternatesFor(pathname)
    .map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${SITE}${a.path === '/' ? '/' : a.path}" />`)
    .join('\n    ')
  if (alternates) out = out.replace('</head>', `    ${alternates}\n  </head>`)
  if (m.jsonLd?.length) {
    const scripts = m.jsonLd
      .map((o) => `<script type="application/ld+json" data-page>${JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>`)
      .join('\n    ')
    out = out.replace('</head>', `    ${scripts}\n  </head>`)
  }
  // The app renders in the browser, so the raw HTML has an empty #root. Serve the page's H1
  // and description there; React replaces the contents of #root on its first render.
  const h1 = m.h1 ?? (found ? m.title.replace(/\s*\|.*$/, '') : null)
  if (!h1) return out
  return out.replace(
    '<div id="root"></div>',
    `<div id="root"><main><h1>${esc(h1)}</h1><p>${esc(m.description)}</p></main></div>`,
  )
}
