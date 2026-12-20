import { sql } from 'drizzle-orm'
import { db, schema } from './db'
import { seedProjects } from './seedProjects'

// POST /api/admin/seed (and `npm run db:seed:local`, which writes the same rows with SQL):
// inserts the initial portfolio only when the projects table is empty. Never touches
// existing data. No blog posts are seeded.

/** Insert the initial projects when there are none. */
export async function seedIfEmpty(): Promise<{ inserted: number; existing: number }> {
  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(schema.projects)
  if (n > 0) return { inserted: 0, existing: n }
  const statements = seedProjects.flatMap((p) => {
    const id = p.id ?? crypto.randomUUID()
    const { gallery = [], ...row } = p
    const project = db.insert(schema.projects).values({ ...row, id, status: 'COMPLETED', published: true })
    const urls = p.imageUrl ? [p.imageUrl, ...gallery] : []
    return [project, ...urls.map((imageUrl, order) => db.insert(schema.projectImages).values({ projectId: id, imageUrl, isPrimary: order === 0, order }))]
  })
  await db.batch(statements as [typeof statements[number], ...typeof statements])
  return { inserted: seedProjects.length, existing: 0 }
}
