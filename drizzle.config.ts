import type { Config } from 'drizzle-kit'

// Generates SQL migrations for D1 into migrations/ (applied with `wrangler d1 migrations apply`).
// Only `npm run db:generate` uses this file; nothing connects to a database from here.
export default {
  schema: './drizzle/schema.ts',
  out: './migrations',
  dialect: 'sqlite',
} satisfies Config
