// Small Web Crypto helpers (Workers have no node:crypto without nodejs_compat).

const enc = new TextEncoder()

export const b64url = (bytes: ArrayBuffer | Uint8Array): string => {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let s = ''
  for (const b of u8) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export const fromB64url = (s: string): Uint8Array => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4))
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

export const toBase64 = (bytes: ArrayBuffer | Uint8Array): string => {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  let s = ''
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000))
  return btoa(s)
}

export const randomToken = (bytes = 32) => b64url(crypto.getRandomValues(new Uint8Array(bytes)))

export const sha256Hex = async (s: string) => {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s)))
  return [...d].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const hmacKey = (secret: string, label: string) =>
  crypto.subtle.importKey('raw', enc.encode(`${label}:${secret}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify'])

export const hmacSign = async (secret: string, label: string, payload: string) =>
  b64url(await crypto.subtle.sign('HMAC', await hmacKey(secret, label), enc.encode(payload)))

/** Constant-time check of a signature made by hmacSign. */
export const hmacVerify = async (secret: string, label: string, payload: string, signature: string) => {
  let sig: Uint8Array
  try {
    sig = fromB64url(signature)
  } catch {
    return false
  }
  return crypto.subtle.verify('HMAC', await hmacKey(secret, label), sig, enc.encode(payload))
}

/* ---------- passwords: PBKDF2-SHA256 ---------- */

// Workers' Web Crypto caps PBKDF2 at 100 000 iterations, so that is what we use.
export const PBKDF2_ITERATIONS = 100_000

const pbkdf2 = async (password: string, salt: Uint8Array, iterations: number) => {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 256))
}

/** "pbkdf2-sha256$<iterations>$<salt>$<hash>" (base64url parts). Same format as scripts/create-admin.ts. */
export const hashPassword = async (password: string) => {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const hash = await pbkdf2(password, salt, PBKDF2_ITERATIONS)
  return `pbkdf2-sha256$${PBKDF2_ITERATIONS}$${b64url(salt)}$${b64url(hash)}`
}

export const verifyPassword = async (password: string, stored: string) => {
  const [scheme, iter, salt, hash] = stored.split('$')
  const iterations = Number(iter)
  if (scheme !== 'pbkdf2-sha256' || !salt || !hash || !(iterations > 0 && iterations <= PBKDF2_ITERATIONS)) return false
  const actual = await pbkdf2(password, fromB64url(salt), iterations)
  const expected = fromB64url(hash)
  if (actual.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < actual.length; i++) diff |= actual[i] ^ expected[i]
  return diff === 0
}
