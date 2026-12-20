import { env } from 'cloudflare:workers'
import { and, desc, eq, gt, lt } from 'drizzle-orm'
import type { AuditCheck, AuditIssue, AuditMetric, AuditResult, CheckState } from '../../src/lib/audit'
import { db, schema } from './db'
import { STUDIO_NAME, emailShell, esc, ownerAddress, row, siteUrl } from './brand'
import { sendMail } from './mail'

// Free mini audit of a visitor's website.
//
// Two sources:
//  1. Google PageSpeed Insights (Lighthouse, mobile) for the scores, Core Web Vitals,
//     the top fixes and a phone screenshot. Set PAGESPEED_API_KEY: without a key Google's
//     shared quota is almost always used up, and only the basic checks below run.
//  2. Our own quick fetch of the page for the basics (HTTPS, title, description,
//     viewport, H1, language, server response). The URL comes from the visitor, so only
//     public hostnames on ports 80/443 are accepted and IP literals in private ranges are
//     refused. (A Worker's fetch() runs on Cloudflare's network and cannot reach a private
//     network anyway.) Redirects are followed by hand so every hop is checked.
//
// Results are kept in D1 (audit_results) for an hour, by URL (so a refresh is free) and by
// id (so the visitor can have them e-mailed from any isolate).

const CACHE_MS = 60 * 60 * 1000
const MAX_HTML = 1_500_000

export class AuditError extends Error {
  status: 400 | 410 | 422 | 502 | 503 | 504
  constructor(message: string, status: 400 | 410 | 422 | 502 | 503 | 504 = 400) {
    super(message)
    this.status = status
  }
}

/* ---------- URL safety ---------- */

const ipv4 = (s: string) => {
  const m = s.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/)
  if (!m) return null
  const parts = m.slice(1).map(Number)
  if (parts.some((p) => p > 255)) return null
  return ((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]
}
const BLOCKED_V4: [string, number][] = [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15],
  ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
]
const inV4 = (ip: number, [net, bits]: [string, number]) => {
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0
  return ((ip & mask) >>> 0) === ((ipv4(net)! & mask) >>> 0)
}
const isIpLiteral = (host: string) => ipv4(host) !== null || host.includes(':')
const isBlockedIp = (host: string) => {
  const v4 = ipv4(host)
  if (v4 !== null) return BLOCKED_V4.some((r) => inV4(v4, r))
  const h = host.toLowerCase()
  const mapped = h.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)
  if (mapped) return isBlockedIp(mapped[1])
  // IPv6 literals: refuse loopback, unspecified, unique-local, link-local, multicast,
  // NAT64, documentation and any other mapped form. Public sites use hostnames anyway.
  return h === '::' || h === '::1' || /^(fc|fd|fe8|fe9|fea|feb|ff|64:ff9b|2001:db8|::ffff)/.test(h)
}

/** Turns what the visitor typed into a public http(s) URL, or throws. */
export const normalizeUrl = (input: unknown): string => {
  let raw = typeof input === 'string' ? input.trim() : ''
  if (!raw || raw.length > 300) throw new AuditError('Zadejte adresu webu, třeba mojefirma.cz.')
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) raw = `https://${raw}`
  let u: URL
  try {
    u = new URL(raw)
  } catch {
    throw new AuditError('Tohle nevypadá jako adresa webu. Zkuste třeba mojefirma.cz.')
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new AuditError('Adresa musí začínat http:// nebo https://.')
  if (u.username || u.password) throw new AuditError('Adresa nesmí obsahovat jméno ani heslo.')
  if (u.port && u.port !== '80' && u.port !== '443') throw new AuditError('Audit umí jen běžné weby na portu 80 nebo 443.')
  const host = u.hostname.replace(/^\[|\]$/g, '')
  if (isIpLiteral(host)) {
    if (isBlockedIp(host)) throw new AuditError('Tuhle adresu audit neotestuje.')
  } else if (!host.includes('.') || host.endsWith('.local') || host.endsWith('.internal') || host === 'localhost' || host.endsWith('.localhost')) {
    throw new AuditError('Zadejte veřejnou adresu webu, třeba mojefirma.cz.')
  }
  u.hash = ''
  return u.toString()
}

interface Fetched {
  finalUrl: string
  status: number
  ttfbMs: number
  html: string
  bytes: number
  redirects: string[]
}

const readCapped = async (res: Response) => {
  if (!res.body) return { html: '', bytes: 0 }
  const reader = res.body.getReader()
  const chunks: Uint8Array[] = []
  let bytes = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    bytes += value.byteLength
    if (bytes > MAX_HTML) {
      await reader.cancel().catch(() => {})
      break
    }
    chunks.push(value)
  }
  const all = new Uint8Array(chunks.reduce((n, c) => n + c.byteLength, 0))
  let off = 0
  for (const c of chunks) {
    all.set(c, off)
    off += c.byteLength
  }
  return { html: new TextDecoder().decode(all), bytes }
}

const fetchPage = async (url: string): Promise<Fetched> => {
  const deadline = Date.now() + 12_000
  const redirects: string[] = []
  let current = url
  for (let hop = 0; hop < 5; hop++) {
    const started = Date.now()
    let res: Response
    try {
      res = await fetch(current, {
        redirect: 'manual',
        signal: AbortSignal.timeout(Math.max(1000, deadline - Date.now())),
        headers: {
          'User-Agent': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36 lwkstudio.com-audit',
          Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
          'Accept-Language': 'cs,en;q=0.7',
        },
      })
    } catch (err) {
      if ((err as Error)?.name === 'TimeoutError' || (err as Error)?.name === 'AbortError') throw new AuditError('Web neodpověděl včas.', 504)
      throw err
    }
    const ttfbMs = Date.now() - started
    const location = res.headers.get('location')
    if (res.status >= 300 && res.status < 400 && location) {
      await res.body?.cancel().catch(() => {})
      const next = new URL(location, current).toString()
      redirects.push(next)
      current = normalizeUrl(next)
      continue
    }
    const { html, bytes } = await readCapped(res)
    return { finalUrl: current, status: res.status, ttfbMs, html, bytes, redirects }
  }
  throw new AuditError('Web přesměrovává pořád dokola.', 502)
}

/* ---------- basic checks from the page's HTML ---------- */

const attrs = (tag: string) => {
  const out: Record<string, string> = {}
  for (const m of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    out[m[1].toLowerCase()] = (m[3] ?? m[4] ?? m[5] ?? '').trim()
  }
  return out
}

const decode = (s: string) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim()

const chars = (n: number) => `${n} ${n === 1 ? 'znak' : n >= 2 && n <= 4 ? 'znaky' : 'znaků'}`
const ms = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')} s` : `${Math.round(n)} ms`)
const kb = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace('.', ',')} MB` : `${Math.round(n / 1000)} kB`)

export const basicChecks = (page: Fetched): AuditCheck[] => {
  const html = page.html
  const head = html.slice(0, 200_000)
  const metas = [...head.matchAll(/<meta\b[^>]*>/gi)].map((m) => attrs(m[0]))
  const meta = (key: string) => metas.find((m) => (m.name ?? m.property ?? '').toLowerCase() === key)?.content
  const title = decode(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '')
  const description = decode(meta('description') ?? '')
  const viewport = meta('viewport') ?? ''
  const lang = attrs(html.match(/<html\b[^>]*>/i)?.[0] ?? '').lang ?? ''
  const h1 = (html.match(/<h1\b/gi) ?? []).length
  const ogImage = meta('og:image')
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((m) => attrs(m[0]))
  const noAlt = imgs.filter((a) => !('alt' in a)).length
  const https = page.finalUrl.startsWith('https:')
  // A site built only in the browser (React, Vue…) sends an almost empty page; headings and
  // images appear once JavaScript runs, which this fetch does not do. Don't report those as missing.
  const bodyText = (html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html)
    .replace(/<(script|style|noscript|template)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const jsOnly = bodyText.length < 120 && /<script\b/i.test(html)

  const c = (id: string, label: string, state: CheckState, detail: string): AuditCheck => ({ id, label, state, detail })
  return [
    c('https', 'Zabezpečení HTTPS', https ? 'good' : 'bad',
      https ? 'Web běží na zabezpečeném spojení.' : 'Web neběží na HTTPS. Prohlížeč ho označí jako nezabezpečený.'),
    c('viewport', 'Přizpůsobení mobilu', /width\s*=\s*device-width/i.test(viewport) ? 'good' : 'bad',
      /width\s*=\s*device-width/i.test(viewport)
        ? 'Stránka se přizpůsobí šířce telefonu.'
        : 'Chybí nastavení pro mobil. Na telefonu se stránka zmenší a text je drobný.'),
    c('title', 'Titulek stránky', !title ? 'bad' : title.length < 15 || title.length > 65 ? 'warn' : 'good',
      !title ? 'Chybí. Google pak neví, jak stránku ve výsledcích nadepsat.'
        : `„${title.slice(0, 80)}${title.length > 80 ? '…' : ''}“ (${chars(title.length)}${title.length > 65 ? ', Google ho zkrátí' : title.length < 15 ? ', je dost krátký' : ''}).`),
    c('description', 'Popis pro Google', !description ? 'bad' : description.length < 70 || description.length > 170 ? 'warn' : 'good',
      !description ? 'Chybí. Google si pod odkaz vybere náhodný kus textu.'
        : `${chars(description.length)}${description.length > 170 ? ', Google ho zkrátí' : description.length < 70 ? ', mohl by říct víc' : ', délka sedí'}.`),
    ...(jsOnly
      ? [c('render', 'Obsah bez JavaScriptu', 'warn',
          'Stránka se skládá až v prohlížeči, bez JavaScriptu je prázdná. Google ji obvykle vykreslí, ale náhledy při sdílení, AI asistenti a některé vyhledávače vidí prázdnou stránku. Nadpisy a obrázky proto tady nehodnotím.')]
      : [
          c('h1', 'Hlavní nadpis (H1)', h1 === 1 ? 'good' : h1 === 0 ? 'bad' : 'warn',
            h1 === 1 ? 'Stránka má jeden hlavní nadpis.' : h1 === 0 ? 'Stránka nemá hlavní nadpis.' : `Stránka má ${h1} hlavní nadpisy, má mít jeden.`),
        ]),
    c('lang', 'Jazyk stránky', lang ? 'good' : 'warn',
      lang ? `Nastaven jazyk „${lang}“.` : 'Jazyk není nastaven. Čtečky a překladače hádají.'),
    c('og', 'Náhled při sdílení', ogImage ? 'good' : 'warn',
      ogImage ? 'Při sdílení na Facebooku nebo WhatsAppu se ukáže obrázek.' : 'Při sdílení odkazu se neukáže žádný obrázek.'),
    ...(jsOnly && imgs.length === 0
      ? []
      : [
          c('alt', 'Popisky obrázků', noAlt === 0 ? 'good' : noAlt <= 2 ? 'warn' : 'bad',
            imgs.length === 0 ? 'V HTML stránky nejsou žádné obrázky.' : noAlt === 0 ? 'Všechny obrázky mají popisek.' : `Bez popisku (alt): ${noAlt} z ${imgs.length} obrázků.`),
        ]),
    c('server', 'Odezva serveru', page.ttfbMs < 600 ? 'good' : page.ttfbMs < 1500 ? 'warn' : 'bad',
      `Server odpověděl za ${ms(page.ttfbMs)}, HTML má ${kb(page.bytes)}.`),
  ]
}

/* ---------- Google PageSpeed Insights ---------- */

interface LhAudit {
  id: string
  title: string
  score: number | null
  scoreDisplayMode?: string
  displayValue?: string
  numericValue?: number
  details?: { type?: string; data?: string; overallSavingsMs?: number; overallSavingsBytes?: number }
  metricSavings?: Record<string, number>
}
interface LhCategory { score: number | null; auditRefs: { id: string; weight: number; group?: string }[] }
interface PsiResponse {
  lighthouseResult?: {
    finalDisplayedUrl?: string
    categories: Record<string, LhCategory>
    audits: Record<string, LhAudit>
  }
  error?: { message?: string }
}

const METRICS: [string, string][] = [
  ['largest-contentful-paint', 'Načtení hlavního obsahu (LCP)'],
  ['first-contentful-paint', 'První obsah na obrazovce (FCP)'],
  ['total-blocking-time', 'Zaseknutí při načítání (TBT)'],
  ['cumulative-layout-shift', 'Poskakování obsahu (CLS)'],
  ['speed-index', 'Index rychlosti'],
]

const toState = (score: number | null | undefined): CheckState =>
  score == null ? 'warn' : score >= 0.9 ? 'good' : score >= 0.5 ? 'warn' : 'bad'

const runPsi = async (url: string) => {
  const key = env.PAGESPEED_API_KEY
  const qs = new URLSearchParams({ url, strategy: 'mobile', locale: 'cs' })
  for (const cat of ['performance', 'accessibility', 'best-practices', 'seo']) qs.append('category', cat)
  if (key) qs.set('key', key)
  const res = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${qs}`, {
    signal: AbortSignal.timeout(75_000),
  })
  const body = (await res.json().catch(() => ({}))) as PsiResponse
  if (!res.ok || !body.lighthouseResult) {
    throw new Error(`PageSpeed ${res.status}: ${body.error?.message ?? 'no result'}`)
  }
  const lh = body.lighthouseResult
  const score = (id: string) => (lh.categories[id]?.score == null ? null : Math.round((lh.categories[id].score as number) * 100))

  const metrics: AuditMetric[] = METRICS.filter(([id]) => lh.audits[id]).map(([id, label]) => ({
    id,
    label,
    value: lh.audits[id].displayValue?.replace(/\u00a0/g, ' ') ?? '',
    state: toState(lh.audits[id].score),
  }))

  // The failed audits that weigh most, the way Lighthouse ranks its own list:
  // performance by estimated time saved, the other categories by weight.
  const seen = new Set<string>()
  const issues: (AuditIssue & { rank: number })[] = []
  const catMap: [string, AuditIssue['category']][] = [
    ['performance', 'performance'], ['seo', 'seo'], ['accessibility', 'accessibility'], ['best-practices', 'best-practices'],
  ]
  for (const [catId, category] of catMap) {
    for (const ref of lh.categories[catId]?.auditRefs ?? []) {
      const a = lh.audits[ref.id]
      if (!a || seen.has(a.id) || ref.group === 'metrics' || ref.group === 'hidden') continue
      if (a.scoreDisplayMode === 'informative' || a.scoreDisplayMode === 'notApplicable' || a.scoreDisplayMode === 'manual') continue
      if (a.score == null || a.score >= 0.9) continue
      const savingsMs = a.details?.overallSavingsMs ?? a.metricSavings?.LCP ?? 0
      if (catId === 'performance' && !savingsMs && !ref.weight) continue
      seen.add(a.id)
      issues.push({
        title: a.title.replace(/`/g, ''),
        savings: savingsMs >= 100 ? `úspora asi ${ms(savingsMs)}` : undefined,
        category,
        rank: catId === 'performance' ? savingsMs / 100 + ref.weight : ref.weight * 3 * (1 - a.score),
      })
    }
  }
  issues.sort((a, b) => b.rank - a.rank)

  const shot = lh.audits['final-screenshot']?.details?.data
  return {
    finalUrl: lh.finalDisplayedUrl || url,
    scores: {
      performance: score('performance'),
      seo: score('seo'),
      accessibility: score('accessibility'),
      bestPractices: score('best-practices'),
    },
    metrics,
    issues: issues.slice(0, 8).map(({ title, savings, category }) => ({ title, savings, category })),
    screenshot: typeof shot === 'string' && shot.startsWith('data:image/') && shot.length < 400_000 ? shot : null,
  }
}

/* ---------- the audit ---------- */

const inflight = new Map<string, Promise<AuditResult>>()
let running = 0

const cachedByUrl = async (url: string) => {
  const [hitRow] = await db.select().from(schema.auditResults)
    .where(and(eq(schema.auditResults.url, url), eq(schema.auditResults.lighthouse, true), gt(schema.auditResults.createdAt, Date.now() - CACHE_MS)))
    .orderBy(desc(schema.auditResults.createdAt)).limit(1)
  return hitRow ? (hitRow.result as AuditResult) : null
}

export const runAudit = async (input: unknown): Promise<AuditResult> => {
  const url = normalizeUrl(input)
  const cached = await cachedByUrl(url).catch(() => null)
  if (cached) return cached
  const pending = inflight.get(url)
  if (pending) return pending
  if (running >= 4) throw new AuditError('Právě běží hodně auditů najednou. Zkuste to prosím za minutu.', 503)

  const job = (async () => {
    running++
    try {
      const [page, psi] = await Promise.allSettled([fetchPage(url), runPsi(url)])
      if (psi.status === 'rejected') console.error('PageSpeed failed:', psi.reason instanceof Error ? psi.reason.message : psi.reason)
      if (page.status === 'rejected' && psi.status === 'rejected') {
        const reason = page.reason
        if (reason instanceof AuditError) throw reason
        const msg = String((reason as Error)?.message ?? '')
        throw new AuditError(
          /dns|not found|resolve/i.test(msg) ? 'Tahle adresa neexistuje. Zkontrolujte, jestli je napsaná správně.' : 'Web se nepodařilo načíst. Zkontrolujte adresu a zkuste to znovu.',
          422,
        )
      }
      const p = psi.status === 'fulfilled' ? psi.value : null
      const result: AuditResult = {
        id: crypto.randomUUID(),
        url,
        finalUrl: p?.finalUrl ?? (page.status === 'fulfilled' ? page.value.finalUrl : url),
        at: new Date().toISOString(),
        lighthouse: !!p,
        scores: p?.scores ?? { performance: null, seo: null, accessibility: null, bestPractices: null },
        metrics: p?.metrics ?? [],
        issues: p?.issues ?? [],
        checks: page.status === 'fulfilled' ? basicChecks(page.value) : [],
        screenshot: p?.screenshot ?? null,
      }
      const now = Date.now()
      await db.insert(schema.auditResults).values({ id: result.id, url, lighthouse: !!p, result, createdAt: now }).catch((err) => console.error('Audit cache write failed:', err))
      // keep the table small
      await db.delete(schema.auditResults).where(lt(schema.auditResults.createdAt, now - CACHE_MS)).catch(() => {})
      return result
    } finally {
      running--
      inflight.delete(url)
    }
  })()
  inflight.set(url, job)
  return job
}

/* ---------- results by e-mail (the lead) ---------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const scoreLine = (label: string, s: number | null) => (s == null ? '' : row(esc(label), `<strong>${s}</strong> / 100`))

export const emailAudit = async (raw: { id?: unknown; email?: unknown; name?: unknown }) => {
  const id = typeof raw.id === 'string' ? raw.id : ''
  const email = typeof raw.email === 'string' ? raw.email.trim().slice(0, 200) : ''
  const name = typeof raw.name === 'string' ? raw.name.trim().slice(0, 120) : ''
  if (!EMAIL_RE.test(email)) throw new AuditError('Zadejte platný e-mail.')
  const stored = /^[0-9a-f-]{36}$/i.test(id)
    ? await db.query.auditResults.findFirst({ where: and(eq(schema.auditResults.id, id), gt(schema.auditResults.createdAt, Date.now() - CACHE_MS)) })
    : undefined
  if (!stored) throw new AuditError('Výsledek už vypršel. Spusťte audit prosím znovu.', 410)
  const r = stored.result as AuditResult
  const site = new URL(r.finalUrl).hostname

  const scores = [
    scoreLine('Rychlost na mobilu', r.scores.performance),
    scoreLine('SEO', r.scores.seo),
    scoreLine('Přístupnost', r.scores.accessibility),
    scoreLine('Zabezpečení a technika', r.scores.bestPractices),
  ].join('')
  const problems = [
    ...r.checks.filter((c) => c.state !== 'good').map((c) => `${c.label}: ${c.detail}`),
    ...r.issues.map((i) => `${i.title}${i.savings ? ` (${i.savings})` : ''}`),
  ].slice(0, 10)
  const list = problems.length
    ? `<ul style="padding-left:20px;margin:0 0 16px">${problems.map((p) => `<li style="margin:0 0 6px">${esc(p)}</li>`).join('')}</ul>`
    : '<p style="margin:0 0 16px">Audit nenašel žádné zásadní problémy.</p>'

  await sendMail({
    to: email,
    replyTo: ownerAddress(),
    subject: `Audit webu ${site}`,
    html: emailShell(`Audit webu ${esc(site)}`, `<p style="margin:0 0 16px">Dobrý den${name ? ` ${esc(name)}` : ''},<br>tady jsou výsledky auditu, měřeno jako na mobilu.</p>
      ${scores ? `<table style="border-collapse:collapse;margin:0 0 16px">${scores}</table>` : ''}
      <h2 style="font-size:17px;font-weight:600;margin:20px 0 8px">Co bychom opravili jako první</h2>${list}
      <p style="margin:0 0 16px">Když budete chtít, projdeme to s vámi a řekneme, co z toho stojí za opravu a kolik by to stálo. Stačí odpovědět na tento e-mail nebo <a href="${siteUrl()}/poptavka" style="color:#B83218">poslat poptávku</a>.</p>`),
    text: `Dobrý den${name ? ` ${name}` : ''},\n\ntady jsou výsledky auditu webu ${site}, měřeno jako na mobilu.\n\n${[
      ['Rychlost na mobilu', r.scores.performance], ['SEO', r.scores.seo], ['Přístupnost', r.scores.accessibility], ['Zabezpečení a technika', r.scores.bestPractices],
    ].filter(([, s]) => s != null).map(([l, s]) => `${l}: ${s}/100`).join('\n')}\n\nCo bychom opravili jako první:\n${problems.map((p) => `- ${p}`).join('\n') || 'Nic zásadního.'}\n\nKdyž budete chtít, projdeme to s vámi. Stačí odpovědět na tento e-mail nebo poslat poptávku: ${siteUrl()}/poptavka\n\n${STUDIO_NAME}\n${siteUrl()}`,
  })

  // The lead, for the owner. A failure here should not fail the visitor's request.
  try {
    await sendMail({
      to: ownerAddress(),
      replyTo: email,
      subject: `Audit webu: ${site} (${email})`,
      html: emailShell('Někdo si nechal poslat audit', `<table style="border-collapse:collapse">
        ${row('Web', `<a href="${esc(r.finalUrl)}">${esc(r.finalUrl)}</a>`)}
        ${row('E-mail', `<a href="mailto:${esc(email)}">${esc(email)}</a>`)}${name ? row('Jméno', esc(name)) : ''}
        ${scores}</table>${list}`),
      text: `Audit webu\n\nWeb: ${r.finalUrl}\nE-mail: ${email}\n${name ? `Jméno: ${name}\n` : ''}\n${problems.map((p) => `- ${p}`).join('\n')}`,
    })
  } catch (err) {
    console.error('Audit lead email failed:', err)
  }
}
