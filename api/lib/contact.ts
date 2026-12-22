import { eq } from 'drizzle-orm'
import { db, schema } from './db'
import { contactEmail } from '../../src/data/site'
import { STUDIO_NAME, emailShell, esc, ownerAddress, row, siteUrl } from './brand'
import { BookingError, createBooking, icsAttachment, parsePerson, personLabel } from './booking'
import { sendMail } from './mail'

// POST /api/contact. Accepts the ContactRequest from src/lib/contract.ts
// (name, email, phone?, message, service?, budget?, slot?, person?) and, for the older forms,
// subject, company, details (inquiry wizard answers), estimate and lang.
// With `slot` the message also books that 15-minute call.

export class ContactError extends Error {
  status: 400 | 409 | 503
  constructor(message: string, status: 400 | 409 | 503 = 400) {
    super(message)
    this.status = status
  }
}

interface Detail { label: string; value: string }

const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

// `details` is the wizard's answers ([{label, value}]) or, from the contact form, one string
// (the client's field of business).
const cleanDetails = (raw: unknown, en: boolean): Detail[] => {
  if (typeof raw === 'string') {
    const v = raw.trim().slice(0, 600)
    return v ? [{ label: en ? 'Field' : 'Obor', value: v }] : []
  }
  if (!Array.isArray(raw)) return []
  return raw
    .filter((d): d is Detail => !!d && typeof d.label === 'string' && typeof d.value === 'string')
    .slice(0, 20)
    .map((d) => ({ label: d.label.slice(0, 80), value: d.value.slice(0, 600) }))
    .filter((d) => d.label && d.value)
}

const detailsTable = (rows: Detail[]) =>
  rows.length ? `<table style="width:100%;border-collapse:collapse;margin:16px 0">${rows.map((d) => row(esc(d.label), esc(d.value))).join('')}</table>` : ''
const detailsText = (rows: Detail[]) => (rows.length ? `\n${rows.map((d) => `${d.label}: ${d.value}`).join('\n')}\n` : '')

export const handleContactForm = async (raw: Record<string, unknown>) => {
  const en = raw?.lang === 'en'
  const name = text(raw.name, 200)
  const email = text(raw.email, 320)
  const phone = text(raw.phone, 50)
  const message = text(raw.message, 5000)
  const service = text(raw.service, 120)
  const budget = text(raw.budget, 120)
  const company = text(raw.company, 200)
  const estimate = text(raw.estimate, 80)
  const slot = text(raw.slot, 40)
  const person = parsePerson(raw.person)
  const subject = text(raw.subject, 300) || service || (en ? 'Message from the website' : 'Zpráva z webu')

  if (!name || !email || !message) {
    throw new ContactError(en ? 'Please fill in your name, email and message.' : 'Vyplňte prosím jméno, e-mail a zprávu.')
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ContactError(en ? 'Invalid email address.' : 'Neplatný formát e-mailu.')
  // Phone is optional, except when a call is booked and for the Czech inquiry wizard
  // (/poptavka, which sends `estimate`), as before.
  if (!phone && (slot || (!en && estimate))) {
    throw new ContactError(en ? 'Please add a phone number.' : 'Vyplňte prosím telefon.')
  }

  // Book the call first: if the slot is gone, nothing is sent and the visitor can pick another.
  let booked: Awaited<ReturnType<typeof createBooking>> | null = null
  if (slot) {
    try {
      booked = await createBooking(
        { startAt: slot, name, email, phone, channel: raw.channel === 'meet' ? 'meet' : 'phone', topic: message.slice(0, 1000), person },
        { notify: false },
      )
    } catch (err) {
      if (err instanceof BookingError) throw new ContactError(err.message, err.status)
      throw err
    }
  }

  const rows: Detail[] = [
    ...(service ? [{ label: en ? 'Service' : 'Služba', value: service }] : []),
    ...(budget ? [{ label: en ? 'Budget' : 'Rozpočet', value: budget }] : []),
    ...(estimate ? [{ label: en ? 'Estimate' : 'Orientační cena', value: estimate }] : []),
    ...cleanDetails(raw.details, en),
    ...(booked ? [{ label: en ? 'Call' : 'Hovor', value: `${booked.when} (${personLabel(person)})` }] : []),
  ]
  const ownerRows: Detail[] = [
    { label: 'Jméno', value: name },
    { label: 'E-mail', value: email },
    { label: 'Telefon', value: phone || '(nevyplněno)' },
    ...(company ? [{ label: 'Firma', value: company }] : []),
    { label: 'Předmět', value: subject },
    { label: 'Pro koho', value: personLabel(person) },
    ...(en ? [{ label: 'Jazyk', value: 'Anglická verze webu, odpovězte anglicky' }] : []),
    ...rows,
  ]

  try {
    // The studio first (most important), the confirmation to the visitor second.
    await sendMail({
      to: ownerAddress(),
      replyTo: email,
      subject: `${en ? '[EN] ' : ''}Nová zpráva: ${name} | ${subject.length > 90 ? `${subject.slice(0, 89)}…` : subject}`,
      html: emailShell('Nová zpráva z webu', `${detailsTable(ownerRows)}
        <p style="margin:16px 0 0;white-space:pre-wrap">${esc(message)}</p>`),
      text: `Nová zpráva z webu\n${detailsText(ownerRows)}\nZpráva:\n${message}\n`,
      attachments: booked ? [icsAttachment(booked.booking, true)] : undefined,
    })
    await sendMail({
      to: email,
      replyTo: ownerAddress(),
      subject: en ? `We got your message | ${STUDIO_NAME}` : `Vaši zprávu máme | ${STUDIO_NAME}`,
      html: en
        ? emailShell('Thanks for your message', `<p style="margin:0 0 16px">Hi ${esc(name)},<br>thanks for getting in touch. One of us will reply within one working day (we are in Prague, CET).</p>
            ${detailsTable(rows)}<p style="margin:16px 0 0">Denis Řezníček and Ondřej Jansa<br>${STUDIO_NAME}</p>`)
        : emailShell('Děkujeme za zprávu', `<p style="margin:0 0 16px">Dobrý den ${esc(name)},<br>děkujeme, vaši zprávu máme. Ozveme se vám nejpozději do jednoho pracovního dne.</p>
            ${detailsTable(rows)}${booked ? '<p style="margin:0 0 16px">Termín hovoru máte zarezervovaný, pozvánka do kalendáře je v příloze.</p>' : ''}
            <p style="margin:16px 0 0">Pokud budete chtít něco doplnit, stačí odpovědět na tento e-mail.</p>
            <p style="margin:16px 0 0">Denis Řezníček a Ondřej Jansa<br>${STUDIO_NAME}</p>`),
      text: en
        ? `Hi ${name},\n\nthanks for getting in touch. One of us will reply within one working day (we are in Prague, CET).\n${detailsText(rows)}\nDenis Řezníček and Ondřej Jansa\n${STUDIO_NAME}\n${siteUrl()}/en`
        : `Dobrý den ${name},\n\nděkujeme, vaši zprávu máme. Ozveme se vám nejpozději do jednoho pracovního dne.\n${detailsText(rows)}\nPokud budete chtít něco doplnit, stačí odpovědět na tento e-mail.\n\nDenis Řezníček a Ondřej Jansa\n${STUDIO_NAME}\n${siteUrl()}`,
      attachments: booked ? [icsAttachment(booked.booking, false)] : undefined,
      headers: { 'List-Unsubscribe': `<mailto:${contactEmail}?subject=${en ? 'Unsubscribe' : 'Odhl%C3%A1sit'}>` },
    })
  } catch (err) {
    console.error('Contact email failed:', err)
    // Free the slot again so the visitor can retry with the same time.
    if (booked) await db.delete(schema.bookings).where(eq(schema.bookings.id, booked.id)).catch(() => {})
    throw new ContactError(
      en ? `Your message could not be sent. Please email us at ${contactEmail}.` : `Zprávu se nepodařilo odeslat. Napište nám prosím na ${contactEmail}.`,
      503,
    )
  }

  return {
    message: en ? 'Message sent' : 'Zpráva byla odeslána',
    booking: booked ? { id: booked.id, startAt: booked.startAt, when: booked.when, person } : null,
  }
}
