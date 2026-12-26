import { metaForPath } from '../../src/data/pages'
import { company, contactEmail, people } from '../../src/data/site'
import { alternatesFor, langOfPath } from '../../src/lib/langPaths'
import { esc } from './serverHtml'

// Puts each page's own <title>, description, preview tags, canonical URL, hreflang links and
// structured data into index.html before it is served, so link previews, crawlers and audits
// that do not run JavaScript see the right page. Static pages come from src/data/pages.ts
// (shared with the browser); pages whose text lives in D1 pass their own PageMeta.

export const SITE = 'https://lwkstudio.com'
const BRAND = company.name

export interface PageMeta {
  path: string
  title: string
  description: string
  ogImage: string
  h1?: string
  jsonLd?: object[]
  /** og:type, default "website" */
  type?: 'website' | 'article'
  /** false: this page has no version in the other language */
  alternates?: boolean
  noindex?: boolean
}

export const ORG_ID = `${SITE}/#organization`
export const personId = (id: string) => `${SITE}/#${id}`

const denis = people[0]

/** Who runs the site: the same on every page, referenced by @id from the page's own objects. */
const siteJsonLd = [
  {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: BRAND,
    alternateName: 'lwk studio',
    legalName: company.operator,
    identifier: { '@type': 'PropertyValue', name: 'IČO', value: company.ico },
    url: `${SITE}/`,
    logo: `${SITE}/logo-light.png`,
    image: `${SITE}/og/home.png`,
    description: 'Studio v Praze, které navrhuje a programuje weby, webové a mobilní aplikace a automatizace pro malé firmy.',
    email: contactEmail,
    telephone: denis.phone,
    address: { '@type': 'PostalAddress', addressLocality: company.city.cs, addressCountry: 'CZ' },
    areaServed: { '@type': 'Country', name: 'Česká republika' },
    knowsLanguage: ['cs', 'en'],
    founder: people.map((p) => ({
      '@type': 'Person',
      '@id': personId(p.id),
      name: p.name,
      jobTitle: p.role.en,
      url: p.site.href,
      email: p.email,
      worksFor: { '@id': ORG_ID },
      sameAs: [p.site.href, ...p.socials.map((s) => s.href)],
    })),
  },
  {
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    name: BRAND,
    url: `${SITE}/`,
    inLanguage: ['cs', 'en'],
    publisher: { '@id': ORG_ID },
  },
]

export const cleanPath = (pathname: string) => pathname.replace(/\/+$/, '') || '/'

/** The entry for a static page in src/data/pages.ts. */
export const staticMetaFor = (pathname: string): PageMeta | undefined => metaForPath(cleanPath(pathname))

export const abs = (url: string) => (/^https?:\/\//.test(url) ? url : `${SITE}${url.startsWith('/') ? '' : '/'}${url}`)

const ldScript = (o: object, attr: string) =>
  `<script type="application/ld+json" ${attr}>${JSON.stringify({ '@context': 'https://schema.org', ...o }).replace(/</g, '\\u003c')}</script>`

/** Swap the home page's head tags in index.html for the requested page's own. */
export function withPageMeta(html: string, m: PageMeta): string {
  const lang = langOfPath(m.path)
  const url = `${SITE}${m.path}`
  const image = abs(m.ogImage)
  // replacer functions: a "$" in a title or a price must not be read as a pattern
  const setMeta = (out: string, attr: 'name' | 'property', key: string, value: string) => {
    const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*/?>`)
    const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`
    return re.test(out) ? out.replace(re, () => tag) : out.replace('</head>', () => `    ${tag}\n  </head>`)
  }
  const append = (out: string, tags: string[]) => (tags.length ? out.replace('</head>', () => `    ${tags.join('\n    ')}\n  </head>`) : out)

  let out = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(m.title)}</title>`)
  out = setMeta(out, 'name', 'description', m.description)
  out = setMeta(out, 'property', 'og:type', m.type ?? 'website')
  out = setMeta(out, 'property', 'og:title', m.title)
  out = setMeta(out, 'property', 'og:description', m.description)
  out = setMeta(out, 'property', 'og:url', url)
  out = setMeta(out, 'property', 'og:image', image)
  // the size tags in index.html describe the studio's own 1200×630 images only
  if (!m.ogImage.startsWith('/og/')) out = out.replace(/\s*<meta property="og:image:(width|height)"[^>]*>/g, '')
  out = setMeta(out, 'name', 'twitter:title', m.title)
  out = setMeta(out, 'name', 'twitter:description', m.description)
  out = setMeta(out, 'name', 'twitter:url', url)
  out = setMeta(out, 'name', 'twitter:image', image)
  if (lang === 'en') {
    out = out.replace('<html lang="cs"', '<html lang="en"')
    out = setMeta(out, 'property', 'og:locale', 'en_US')
  }
  if (m.noindex) {
    out = setMeta(out, 'name', 'robots', 'noindex, follow')
    return out.replace(/\s*<link rel="canonical"[^>]*>/, '')
  }
  out = out.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, () => `<link rel="canonical" href="${esc(url)}" />`)
  const alternates = m.alternates === false ? [] : alternatesFor(m.path)
  return append(out, [
    ...alternates.map((a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${esc(`${SITE}${a.path}`)}" />`),
    ...siteJsonLd.map((o) => ldScript(o, 'data-site')),
    ...(m.jsonLd ?? []).map((o) => ldScript(o, 'data-page')),
  ])
}
