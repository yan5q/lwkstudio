import { env } from 'cloudflare:workers'
import { db, schema } from './db'
import { fromAddress } from './brand'

// One way to send email for the whole site: sendMail(). The driver comes from MAIL_DRIVER:
//
//   outbox  (default, local) nothing leaves the machine: every email is stored in the D1
//           mail_outbox table and shown in the admin under "Outbox", so the owners see
//           exactly what a client would receive (including client-zone login links).
//   resend  production: sent through Resend's HTTP API with RESEND_API_KEY, from
//           RESEND_FROM. Each email is also written to mail_outbox with status sent/failed.

export interface MailAttachment {
  filename: string
  /** base64 */
  content: string
  contentType: string
}

export interface Mail {
  to: string
  subject: string
  text: string
  html: string
  replyTo?: string
  attachments?: MailAttachment[]
  /** extra SMTP headers, forwarded by Resend */
  headers?: Record<string, string>
}

export class MailError extends Error {}

const sizeOf = (b64: string) => Math.floor((b64.length * 3) / 4)

const record = async (mail: Mail, status: 'outbox' | 'sent' | 'failed', error?: string) => {
  const [row] = await db.insert(schema.mailOutbox).values({
    to: mail.to,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
    replyTo: mail.replyTo ?? null,
    attachments: mail.attachments?.map((a) => ({ filename: a.filename, contentType: a.contentType, size: sizeOf(a.content) })) ?? null,
    status,
    error: error ? error.slice(0, 1000) : null,
  }).returning({ id: schema.mailOutbox.id })
  return row.id
}

const sendViaResend = async (mail: Mail): Promise<void> => {
  const apiKey = env.RESEND_API_KEY
  if (!apiKey) throw new MailError('RESEND_API_KEY is not set (MAIL_DRIVER=resend).')
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: fromAddress(),
      to: [mail.to],
      subject: mail.subject,
      html: mail.html,
      // the plain-text part markedly improves deliverability
      text: mail.text,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
      ...(mail.headers ? { headers: mail.headers } : {}),
      ...(mail.attachments?.length
        ? { attachments: mail.attachments.map((a) => ({ filename: a.filename, content: a.content, content_type: a.contentType })) }
        : {}),
    }),
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new MailError(`Resend ${res.status}: ${body.slice(0, 300)}`)
  }
}

/** Send (or, with the outbox driver, only store) one email. Throws MailError when it cannot be sent. */
export const sendMail = async (mail: Mail): Promise<{ id: string; driver: string }> => {
  const driver = (env.MAIL_DRIVER || 'outbox').toLowerCase()
  if (driver === 'outbox') {
    const id = await record(mail, 'outbox')
    console.log(`[mail outbox] ${id} to=${mail.to} subject="${mail.subject}"`)
    return { id, driver }
  }
  if (driver === 'resend') {
    try {
      await sendViaResend(mail)
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      await record(mail, 'failed', message).catch(() => {})
      console.error(`[mail resend] failed to=${mail.to}: ${message}`)
      throw err instanceof MailError ? err : new MailError(message)
    }
    return { id: await record(mail, 'sent').catch(() => 'unrecorded'), driver }
  }
  throw new MailError(`Unknown MAIL_DRIVER "${driver}" (use outbox or resend).`)
}
