import { env } from 'cloudflare:workers'
import { and, asc, gte, lt } from 'drizzle-orm'
import { db, isUniqueViolation, schema } from './db'
import { PEOPLE, STUDIO_NAME, emailShell, esc, ownerAddress, row, siteUrl } from './brand'
import { toBase64 } from './crypto'
import { sendMail, type MailAttachment } from './mail'

// 15-minute calls, booked straight from the site.
//
// Availability is a simple weekly rule in Prague time, set by variables so it can change
// without new code:
//   BOOKING_HOURS      "9-17"  first and last hour of the day (calls start before the last hour)
//   BOOKING_WEEKDAYS   "1-5"   ISO weekdays, 1 = Monday
//   BOOKING_DAYS       "21"    how many days ahead people can book
//   BOOKING_LEAD_HOURS "12"    minimum notice
// Slots sit on a 30-minute grid, so every 15-minute call has a 15-minute gap after it.
// One studio calendar: a slot is taken whoever of the two takes the call.

const TZ = 'Europe/Prague'
const SLOT_MINUTES = 30
export const CALL_MINUTES = 15

export type CallPerson = 'denis' | 'ondrej' | 'any'
export type Channel = 'phone' | 'meet'

const range = (value: string | undefined, fallback: [number, number]): [number, number] => {
  const m = value?.match(/^\s*(\d{1,2})\s*-\s*(\d{1,2})\s*$/)
  if (!m) return fallback
  const a = Number(m[1]), b = Number(m[2])
  return a < b ? [a, b] : fallback
}
const num = (value: string | undefined, fallback: number) => {
  const n = Number(value)
  return value !== undefined && value !== '' && Number.isFinite(n) && n >= 0 ? n : fallback
}

const config = () => ({
  hours: range(env.BOOKING_HOURS, [9, 17]),
  weekdays: range(env.BOOKING_WEEKDAYS, [1, 5]),
  days: Math.min(60, num(env.BOOKING_DAYS, 21)),
  leadMs: num(env.BOOKING_LEAD_HOURS, 12) * 3600_000,
})

/* ---------- Prague time helpers ---------- */

const partsFmt = new Intl.DateTimeFormat('en-GB', {
  timeZone: TZ,
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

const pragueParts = (ms: number) => {
  const p = Object.fromEntries(partsFmt.formatToParts(ms).map((x) => [x.type, x.value]))
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute }
}

/** The instant at which Prague's clock shows the given wall time. */
const pragueToUtc = (y: number, m: number, d: number, h: number, min: number) => {
  const wall = Date.UTC(y, m - 1, d, h, min)
  let guess = wall
  for (let i = 0; i < 2; i++) {
    const p = pragueParts(guess)
    guess += wall - Date.UTC(p.y, p.m - 1, p.d, p.h, p.min)
  }
  return guess
}

const isoDate = (y: number, m: number, d: number) =>
  `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`

/** Czech public holidays for a year, as YYYY-MM-DD. */
const holidays = (y: number) => {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1
  const easter = Date.UTC(y, month - 1, day)
  const shift = (days: number) => {
    const t = new Date(easter + days * 86400_000)
    return isoDate(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate())
  }
  const fixed = ['01-01', '05-01', '05-08', '07-05', '07-06', '09-28', '10-28', '11-17', '12-24', '12-25', '12-26']
  return new Set([...fixed.map((md) => `${y}-${md}`), shift(-2), shift(1)])
}

/* ---------- slots ---------- */

export interface Day {
  date: string
  slots: string[]
}

const candidateSlots = (now = Date.now()) => {
  const { hours, weekdays, days, leadMs } = config()
  const today = pragueParts(now)
  const out: Day[] = []
  for (let i = 0; i <= days; i++) {
    const noon = new Date(Date.UTC(today.y, today.m - 1, today.d + i, 12))
    const y = noon.getUTCFullYear(), m = noon.getUTCMonth() + 1, d = noon.getUTCDate()
    const iso = ((noon.getUTCDay() + 6) % 7) + 1
    const date = isoDate(y, m, d)
    if (iso < weekdays[0] || iso > weekdays[1] || holidays(y).has(date)) continue
    const slots: string[] = []
    for (let t = hours[0] * 60; t + CALL_MINUTES <= hours[1] * 60; t += SLOT_MINUTES) {
      const at = pragueToUtc(y, m, d, Math.floor(t / 60), t % 60)
      if (at - now >= leadMs) slots.push(new Date(at).toISOString())
    }
    if (slots.length) out.push({ date, slots })
  }
  return out
}

export const freeSlots = async (now = Date.now()): Promise<Day[]> => {
  const days = candidateSlots(now)
  if (!days.length) return days
  const first = new Date(days[0].slots[0])
  const last = new Date(new Date(days[days.length - 1].slots.at(-1)!).getTime() + 1)
  const taken = await db
    .select({ startAt: schema.bookings.startAt })
    .from(schema.bookings)
    .where(and(gte(schema.bookings.startAt, first), lt(schema.bookings.startAt, last)))
  const busy = new Set(taken.map((b) => b.startAt.toISOString()))
  return days
    .map((d) => ({ date: d.date, slots: d.slots.filter((s) => !busy.has(s)) }))
    .filter((d) => d.slots.length)
}

/* ---------- booking ---------- */

export interface BookingInput {
  startAt?: unknown
  /** older name of startAt */
  start?: unknown
  name?: unknown
  email?: unknown
  phone?: unknown
  channel?: unknown
  topic?: unknown
  person?: unknown
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

const longFmt = new Intl.DateTimeFormat('cs-CZ', {
  timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
})
export const formatWhen = (d: Date) => longFmt.format(d)

export const personLabel = (p: string) =>
  p === 'denis' || p === 'ondrej' ? PEOPLE[p].name : 'Kdokoli z nás'

const channelLabel = (c: string) => (c === 'meet' ? 'Videohovor (Google Meet)' : 'Telefon')

/** iCalendar invite so the call lands in both calendars with one click. */
export const icsFor = (b: schema.Booking, forOwner: boolean) => {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const end = new Date(b.startAt.getTime() + CALL_MINUTES * 60_000)
  const line = (s: string) => s.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n')
  const how = b.channel === 'meet' ? 'Videohovor (odkaz přijde e-mailem)' : `Telefon: ${b.phone}`
  const summary = forOwner ? `Hovor: ${b.name} (${personLabel(b.person)})` : `Hovor s ${STUDIO_NAME}`
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//lwkstudio.com//booking//CS', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${b.id}@lwkstudio.com`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(b.startAt)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${line(summary)}`,
    `DESCRIPTION:${line(`${how}${b.topic ? `\nTéma: ${b.topic}` : ''}`)}`,
    `LOCATION:${line(b.channel === 'meet' ? 'Online' : 'Telefon')}`,
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
}

export const icsAttachment = (b: schema.Booking, forOwner: boolean): MailAttachment => ({
  filename: 'hovor.ics',
  content: toBase64(new TextEncoder().encode(icsFor(b, forOwner))),
  contentType: 'text/calendar; charset=utf-8',
})

export class BookingError extends Error {
  status: 400 | 409
  constructor(message: string, status: 400 | 409 = 400) {
    super(message)
    this.status = status
  }
}

export const parsePerson = (v: unknown): CallPerson => (v === 'denis' || v === 'ondrej' ? v : 'any')

/** Validate and store a booking. Emails go out unless `notify` is false (the contact form sends its own). */
export const createBooking = async (input: BookingInput, { notify = true }: { notify?: boolean } = {}) => {
  const name = str(input.name, 200)
  const email = str(input.email, 320)
  const phone = str(input.phone, 50)
  const topic = str(input.topic, 1000)
  const channel: Channel = input.channel === 'meet' || input.channel === 'video' ? 'meet' : 'phone'
  const person = parsePerson(input.person)
  const start = str(input.startAt, 40) || str(input.start, 40)

  if (!name || !email || !start) throw new BookingError('Vyplňte prosím jméno, e-mail a vyberte čas.')
  if (channel === 'phone' && !phone) throw new BookingError('Vyplňte prosím telefon, na který vám zavoláme.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BookingError('Neplatný formát e-mailu.')

  const startAt = new Date(start)
  if (Number.isNaN(startAt.getTime())) throw new BookingError('Neplatný čas hovoru.')
  const allowed = candidateSlots().some((d) => d.slots.includes(startAt.toISOString()))
  if (!allowed) throw new BookingError('Tento čas už není k dispozici. Vyberte prosím jiný.', 409)

  let booking: schema.Booking
  try {
    ;[booking] = await db.insert(schema.bookings).values({ startAt, name, email, phone, channel, topic, person }).returning()
  } catch (err) {
    if (isUniqueViolation(err)) throw new BookingError('Tento čas si právě někdo zarezervoval. Vyberte prosím jiný.', 409)
    throw err
  }

  const when = formatWhen(booking.startAt)
  if (notify) {
    const how = channel === 'meet' ? 'Videohovor, odkaz vám pošleme před hovorem' : `Zavoláme vám na ${phone}`
    const who = person === 'any' ? 'Zavolá vám jeden z nás dvou.' : `Hovor s vámi povede ${personLabel(person)}.`
    try {
      await sendMail({
        to: ownerAddress(),
        replyTo: email,
        subject: `Rezervace hovoru: ${name}, ${when} (${personLabel(person)})`,
        html: emailShell('Nová rezervace hovoru', `<table style="border-collapse:collapse">
          ${row('Kdy', esc(when))}${row('S kým', esc(personLabel(person)))}${row('Jméno', esc(name))}
          ${phone ? row('Telefon', `<a href="tel:${esc(phone)}">${esc(phone)}</a>`) : ''}
          ${row('E-mail', `<a href="mailto:${esc(email)}">${esc(email)}</a>`)}
          ${row('Forma', channelLabel(channel))}
          ${topic ? row('Téma', esc(topic).replace(/\n/g, '<br>')) : ''}</table>`),
        text: `Nová rezervace hovoru\n\nKdy: ${when}\nS kým: ${personLabel(person)}\nJméno: ${name}\n${phone ? `Telefon: ${phone}\n` : ''}E-mail: ${email}\nForma: ${channelLabel(channel)}\n${topic ? `Téma: ${topic}\n` : ''}`,
        attachments: [icsAttachment(booking, true)],
      })
      await sendMail({
        to: email,
        replyTo: ownerAddress(),
        subject: `Hovor potvrzen: ${when}`,
        html: emailShell('Hovor je zarezervovaný', `<p style="margin:0 0 16px">Dobrý den ${esc(name)},<br>děkujeme, těšíme se na hovor. ${esc(who)}</p>
          <table style="border-collapse:collapse">${row('Kdy', esc(when))}${row('Délka', `${CALL_MINUTES} minut`)}${row('Jak', esc(how))}</table>
          <p style="margin:16px 0 0;font-size:14px;color:#67635D">V příloze je pozvánka do kalendáře. Pokud se vám čas nehodí, stačí odpovědět na tento e-mail.</p>`),
        text: `Dobrý den ${name},\n\nděkujeme, těšíme se na hovor. ${who}\n\nKdy: ${when}\nDélka: ${CALL_MINUTES} minut\nJak: ${how}\n\nV příloze je pozvánka do kalendáře. Pokud se vám čas nehodí, stačí odpovědět na tento e-mail.\n\n${STUDIO_NAME}\n${siteUrl()}`,
        attachments: [icsAttachment(booking, false)],
      })
    } catch (err) {
      // The slot is saved either way; the owners see it in the admin.
      console.error('Booking email failed:', err)
    }
  }

  return { id: booking.id, start: booking.startAt.toISOString(), startAt: booking.startAt.toISOString(), when, person, booking }
}

export const upcomingBookings = () =>
  db.select().from(schema.bookings)
    .where(gte(schema.bookings.startAt, new Date(Date.now() - 24 * 3600_000)))
    .orderBy(asc(schema.bookings.startAt))
