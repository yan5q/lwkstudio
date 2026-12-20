// Create an admin (or reset an existing admin's password) in D1.
//
//   npm run admin:create -- --email denis@lwkstudio.com --name "Denis Řezníček" --person denis
//   npm run admin:create -- --email ondrej@lwkstudio.com --name "Ondřej Jansa" --person ondrej --remote
//
// The password is asked for interactively (or read from ADMIN_PASSWORD, handy for scripts).
// It is hashed here with PBKDF2-SHA256 (100 000 iterations, random salt) in the same format
// the Worker checks (api/lib/crypto.ts); only the hash is stored. Re-running for an existing
// email replaces the password and signs that admin out everywhere.
// Add --print to only print the SQL instead of running it.
import readline from 'node:readline'
import { d1, q, target } from './d1'

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : undefined
}

const email = arg('email')?.trim().toLowerCase()
const name = arg('name')?.trim()
const person = arg('person')
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || (person !== 'denis' && person !== 'ondrej')) {
  console.error('Usage: npm run admin:create -- --email <email> --name "<full name>" --person denis|ondrej [--remote] [--print]')
  process.exit(1)
}

const askHidden = (prompt: string) =>
  new Promise<string>((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream }
    let muted = false
    out._writeToOutput = (s: string) => { if (!muted || s.includes('\n')) process.stdout.write(muted ? '\n' : s) }
    rl.question(prompt, (answer) => { rl.close(); resolve(answer) })
    muted = true
  })

const b64url = (u8: Uint8Array) => Buffer.from(u8).toString('base64url')
const ITERATIONS = 100_000 // Workers' Web Crypto maximum for PBKDF2

async function main() {
  let password = process.env.ADMIN_PASSWORD
  if (!password) {
    password = await askHidden('Password (at least 12 characters): ')
    const again = await askHidden('Repeat password: ')
    if (password !== again) throw new Error('Passwords do not match.')
  }
  if (password.length < 12) throw new Error('Password must have at least 12 characters.')

  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, key, 256))
  const hash = `pbkdf2-sha256$${ITERATIONS}$${b64url(salt)}$${b64url(bits)}`

  const sql = `INSERT INTO admins (id, email, name, person, password_hash, session_version, created_at)
VALUES (${q(crypto.randomUUID())}, ${q(email)}, ${q(name)}, ${q(person)}, ${q(hash)}, 1, ${Date.now()})
ON CONFLICT(email) DO UPDATE SET name = excluded.name, person = excluded.person,
  password_hash = excluded.password_hash, session_version = admins.session_version + 1;`

  if (process.argv.includes('--print')) {
    console.log(sql)
    return
  }
  d1(sql)
  console.log(`Admin ${email} (${person}) saved in the ${target}.`)
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
