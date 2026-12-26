# Admin panel

For the two managing directors, Denis Řezníček and Ondřej Jansa. Each has an own account
(email + password).

- Local: <http://localhost:5173/admin/login> (with `npm run dev:all`)
- Production: `https://lwkstudio.com/admin/login`

## Accounts

There is no sign-up. Accounts are created from the command line, locally or with `--remote` in
production:

```bash
npm run admin:create -- --email denis@lwkstudio.com --name "Denis Řezníček" --person denis
npm run admin:create -- --email ondrej@lwkstudio.com --name "Ondřej Jansa" --person ondrej [--remote]
```

The script asks for the password (or reads `ADMIN_PASSWORD` from the environment), hashes it with
PBKDF2-SHA256 (100 000 iterations, the Workers maximum, random 16-byte salt) and writes it to the
`admins` table through `wrangler d1 execute`. Running it again for the same email sets a new
password and signs that person out everywhere. `--print` only prints the SQL.

## Sessions and security

- `POST /api/admin/login { email, password }` returns `{ token, expiresAt, admin }`. The token is
  `<adminId>.<sessionVersion>.<expiresAt>.<HMAC-SHA256>` signed with `SESSION_SECRET`, valid 12
  hours, kept in the browser's `localStorage` and sent as `Authorization: Bearer <token>`.
- Login is limited to 5 attempts per 15 minutes per IP and 10 per 15 minutes per email (D1-backed).
- **Účet** tab: change password (signs out other sessions), sign out everywhere, list of admins.
- Rotating `SESSION_SECRET` signs everybody out.

## What is in the panel

- **Projekty**: all portfolio fields from the contract: owner (Denis / Ondřej / studio), slug,
  client, field, year, role, summary, description, technologies, status, order, featured,
  *Na webu* (published), images (upload to R2, primary image, order), the case study
  (situation, what was built, how it works, results, note, quote) and English overrides
  (empty fields fall back to Czech). The public site shows projects that are *Hotovo* and *Na webu*.
  With an empty database the tab offers to insert the initial portfolio.
- **Rozesílání**: read-only outreach dashboard: firms, stage, sent e-mails, replies and hourly runs.
  The outreach engine (separate private repository) sends the data to `POST /api/outreach/sync`
  with the key made at the bottom of the tab. The key is shown once, stored hashed, and can only
  write this data. The Worker creates the `outreach_*` tables itself if they are missing.
- **Blog**: title, slug (made from the title, Czech diacritics stripped), language, author
  (defaults to whoever is logged in), excerpt, tags, cover image, Markdown body with a live
  preview, draft / publish / unpublish, delete. Reading time is computed at ~200 words a minute.
- **Hovory**: upcoming 15-minute calls with who takes them; cancelling frees the slot.
- **Klienti**: client zone (clients, their projects, milestones, invoices with PDFs, files in R2,
  login invitations).
- **Odeslané e-maily**: every email the site sent or, locally, would have sent (HTML + text,
  attachments, status). With `MAIL_DRIVER=outbox` this is the only place emails go, including
  client-zone login links.

## Seeding

`npm run db:seed:local` (or `db:seed:remote`), or the button in the empty Projects tab
(`POST /api/admin/seed`). Both insert the initial portfolio only when the `projects` table is
empty: Denis's eight projects (with their case studies and English texts) and Ondřej's four
(TOTOSOFT, Sole di Vino, ThinkHome, Lex Defensio Initiative). No blog posts are seeded.

## Admin API

All need `Authorization: Bearer <token>` except login.

| Method | Path | |
|---|---|---|
| POST | `/api/admin/login` | `{ email, password }` |
| GET | `/api/admin/me` | the logged-in `AdminUser` |
| GET | `/api/admin/admins` | both admins |
| POST | `/api/admin/password` | `{ currentPassword, newPassword }`, returns a new token |
| POST | `/api/admin/logout-all` | |
| POST | `/api/admin/seed` | initial portfolio into an empty DB |
| GET/POST | `/api/admin/projects` | list (incl. unpublished) / create |
| GET/PUT/DELETE | `/api/admin/projects/:id` | |
| PATCH | `/api/admin/projects/:id/status`, `/featured` | |
| POST | `/api/admin/upload/images` | multipart `files` → `[{ url, key }]` in R2 |
| GET/POST | `/api/admin/blog` | list (incl. drafts) / create |
| GET/PUT/DELETE | `/api/admin/blog/:id` | |
| POST | `/api/admin/blog/:id/publish`, `/unpublish` | |
| GET/DELETE | `/api/admin/bookings`, `/api/admin/bookings/:id` | |
| GET | `/api/admin/outbox`, `/api/admin/outbox/:id` | DELETE `/api/admin/outbox/:id` |
| GET | `/api/admin/outreach`, `/api/admin/outreach/:slug` | POST `/api/admin/outreach/token` makes a new key |
| … | `/api/admin/clients…`, `/api/admin/client-…` | client zone |
