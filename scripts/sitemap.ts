// Writes public/sitemap.xml from the route list in src/data/pages.ts (runs before every build).
import fs from 'fs'
import { routeMeta, SITE_URL } from '../src/data/pages.js'
import { alternatesFor } from '../src/lib/langPaths.js'

const today = new Date().toISOString().slice(0, 10)
// Static HTML files; Cloudflare serves them without the .html ending.
const legal = ['zasady-ochrany-osobnich-udaju', 'obchodni-podminky', 'zasady-pouzivani-cookies', 'gdpr-informace']

const urls = [
  ...routeMeta.map((m) => ({ loc: `${SITE_URL}${m.path}`, lastmod: today, changefreq: m.changefreq, priority: m.priority, alt: alternatesFor(m.path) })),
  ...legal.map((f) => ({ loc: `${SITE_URL}/${f}`, lastmod: '2026-12-26', changefreq: 'yearly', priority: 0.3, alt: [] })),
]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls
  .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n${u.alt.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${SITE_URL}${a.path}" />\n`).join('')}    <lastmod>${u.lastmod}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority.toFixed(1)}</priority>\n  </url>`)
  .join('\n')}
</urlset>
`
fs.writeFileSync('public/sitemap.xml', xml)
console.log(`sitemap.xml: ${urls.length} URLs`)
