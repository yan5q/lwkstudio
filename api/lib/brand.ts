import { env } from 'cloudflare:workers'
import { contactEmail } from '../../src/data/site'

// Lowkey Studio: names and addresses used in emails, links and page meta.
export const STUDIO_NAME = 'Lowkey Studio'
export const STUDIO_EMAIL = 'studio@lwkstudio.com' // placeholder company inbox
export const siteUrl = () => (env.SITE_URL || 'https://lwkstudio.com').replace(/\/+$/, '')
/** Where form submissions and booking notices go. */
export const ownerAddress = () => env.CONTACT_TO || contactEmail
export const fromAddress = () => env.RESEND_FROM || `${STUDIO_NAME} <${STUDIO_EMAIL}>`
export const isDev = () => env.ENVIRONMENT === 'development'

export const PEOPLE = {
  denis: { name: 'Denis Řezníček', short: 'Denis' },
  ondrej: { name: 'Ondřej Jansa', short: 'Ondřej' },
} as const

// Escape user-supplied values before interpolating into email HTML.
export const esc = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

/** Plain, brand-coloured email layout: paper background, square corners, 1px lines. */
export const emailShell = (title: string, body: string) => `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:32px 16px;background:#EDEAE4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#1C1B1A;line-height:1.6">
<div style="max-width:560px;margin:0 auto;background:#F7F5F0;border:1px solid #CFCAC1;padding:32px">
<p style="margin:0 0 20px;font-family:ui-monospace,Menlo,monospace;font-size:12px;letter-spacing:.02em;text-transform:uppercase;color:#67635D">${STUDIO_NAME}</p>
<h1 style="margin:0 0 16px;font-size:22px;font-weight:600">${title}</h1>${body}
<p style="margin:28px 0 0;padding-top:20px;border-top:1px solid #CFCAC1;font-size:14px;color:#67635D">${STUDIO_NAME} · Praha · <a href="${siteUrl()}" style="color:#B83218">${siteUrl().replace(/^https?:\/\//, '')}</a> · <a href="mailto:${contactEmail}" style="color:#B83218">${contactEmail}</a></p>
</div></body></html>`

export const row = (label: string, value: string) =>
  `<tr><td style="padding:6px 16px 6px 0;color:#67635D;font-size:14px;vertical-align:top;white-space:nowrap">${label}</td><td style="padding:6px 0;font-size:15px">${value}</td></tr>`
