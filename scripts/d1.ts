// Run SQL against the D1 database through wrangler (local Miniflare state by default,
// the real database with --remote). Used by the Node scripts in this folder.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

export const remote = process.argv.includes('--remote')
const where = remote ? '--remote' : '--local'

/** SQL string literal */
export const q = (v: string | number | boolean | null | undefined) =>
  v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : typeof v === 'boolean' ? (v ? '1' : '0') : `'${String(v).replace(/'/g, "''")}'`

/** Run SQL statements and return the rows of each statement (wrangler --json output). */
export function d1(sql: string): { results: Record<string, unknown>[] }[] {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lwk-d1-')), 'q.sql')
  fs.writeFileSync(file, sql)
  try {
    const out = execFileSync('npx', ['wrangler', 'd1', 'execute', 'DB', where, '--file', file, '--json', '--yes'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    })
    return JSON.parse(out)
  } finally {
    fs.rmSync(path.dirname(file), { recursive: true, force: true })
  }
}

export const target = remote ? 'remote D1 database' : 'local D1 database (.wrangler/state)'
