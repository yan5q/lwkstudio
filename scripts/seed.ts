// Seed the initial portfolio into an EMPTY projects table (local by default, --remote for
// production). Does nothing if any project exists. Blog posts are not seeded.
//   npm run db:seed:local
//   npm run db:seed:remote
import { seedProjects } from '../api/lib/seedProjects'
import { d1, q, target } from './d1'

const [{ results }] = d1('SELECT count(*) AS n FROM projects;')
const n = Number(results[0]?.n ?? 0)
if (n > 0) {
  console.log(`Seed skipped: the ${target} already has ${n} projects.`)
  process.exit(0)
}

const now = Date.now()
const json = (v: unknown) => (v == null ? 'NULL' : q(JSON.stringify(v)))
const statements = seedProjects.flatMap((p) => {
  const id = p.id ?? crypto.randomUUID()
  const rows = [
    `INSERT INTO projects (id, slug, title, category, description, image_url, website_url, technologies, status, featured, published, "order", owner, client, field, year, role, summary, case_study, en, created_at, updated_at) VALUES (${[
      q(id), q(p.slug), q(p.title), q(p.category), q(p.description), q(p.imageUrl), q(p.websiteUrl), json(p.technologies),
      q('COMPLETED'), q(p.featured), q(true), q(p.order), q(p.owner), q(p.client), q(p.field), q(p.year), q(p.role), q(p.summary),
      json(p.caseStudy), json(p.en), q(now), q(now),
    ].join(', ')});`,
  ]
  const urls = p.imageUrl ? [p.imageUrl, ...(p.gallery ?? [])] : []
  urls.forEach((url, order) => {
    rows.push(`INSERT INTO project_images (id, project_id, image_url, is_primary, "order", created_at) VALUES (${[q(crypto.randomUUID()), q(id), q(url), q(order === 0), q(order), q(now)].join(', ')});`)
  })
  return rows
})
d1(statements.join('\n'))
console.log(`Seeded ${seedProjects.length} projects into the ${target}.`)
