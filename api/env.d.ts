// Bindings and variables of the Worker (wrangler.jsonc + secrets / .dev.vars).
declare namespace Cloudflare {
  interface Env {
    DB: D1Database
    IMAGES: R2Bucket
    ASSETS: Fetcher
    /** "development" locally (.dev.vars), unset or "production" in production */
    ENVIRONMENT?: string
    /** Signs admin and client sessions. At least 32 random characters. */
    SESSION_SECRET?: string
    /** outbox (default: store only, nothing is sent) | resend */
    MAIL_DRIVER?: string
    /** Secret. Required for MAIL_DRIVER=resend. */
    RESEND_API_KEY?: string
    /** Sender on a Resend-verified domain, default "Lowkey Studio <studio@lwkstudio.com>" */
    RESEND_FROM?: string
    CONTACT_TO?: string
    SITE_URL?: string
    ALLOWED_ORIGINS?: string
    PAGESPEED_API_KEY?: string
    BOOKING_HOURS?: string
    BOOKING_WEEKDAYS?: string
    BOOKING_DAYS?: string
    BOOKING_LEAD_HOURS?: string
  }
}
type Env = Cloudflare.Env
