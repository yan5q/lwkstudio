// Renders every static page to HTML after `vite build`, into dist/_pre/<name>.txt.
// The Worker (api/worker.ts) puts the right fragment into index.html, so visitors, search
// engines and AI crawlers get the whole text without running JavaScript.
import fs from 'node:fs'
import { paths, render } from '../.ssr/entry-server.js'

const fileOf = (path) => (path === '/' ? 'home' : path.slice(1).replaceAll('/', '~'))
// Pages with content from the database are rendered once with "__slug__" and filled in by the Worker.
const extra = ['/project/__slug__', '/en/project/__slug__', '/blog/__slug__', '/en/blog/__slug__', '/404', '/en/404']

fs.rmSync('dist/_pre', { recursive: true, force: true })
fs.mkdirSync('dist/_pre', { recursive: true })
let bytes = 0
for (const path of [...paths, ...extra]) {
  const html = await render(path)
  if (!html.includes('<h1') && !html.includes('<!--slot:')) throw new Error(`Prerender: ${path} has no <h1>`)
  fs.writeFileSync(`dist/_pre/${fileOf(path)}.txt`, html)
  bytes += html.length
}
console.log(`prerender: ${paths.length + extra.length} pages, ${Math.round(bytes / 1024)} kB`)
process.exit(0)
