# lwkstudio.com – Lowkey Studio

Website of Lowkey Studio, a two-person web studio in Prague (Denis Řezníček and Ondřej Jansa).
Czech at `/`, English at `/en`. Portfolio with case studies, blog, services and pricing, contact
form with call booking, a free web audit, a client zone and an admin panel for both founders.

## Stack

- **Frontend:** React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router (`src/`)
- **API:** [Hono](https://hono.dev) on a Cloudflare Worker (`api/`)
- **Database:** Cloudflare D1 (SQLite) with [Drizzle ORM](https://orm.drizzle.team) (`drizzle/schema.ts`, SQL in `migrations/`)
- **Images and files:** Cloudflare R2 (binding `IMAGES`), served from `GET /api/images/:key`
- **Email:** one `sendMail()` (`api/lib/mail.ts`). Locally every email goes to an **outbox** table
  you read in the admin; in production it is sent through [Resend](https://resend.com)
- **Hosting:** one Worker serves the API and the built app from `./dist` (`wrangler.jsonc`)

Everything runs locally without a Cloudflare account: `wrangler dev` simulates D1 and R2 on disk
in `.wrangler/state/`.

## Local development (the main workflow)

Requirements: Node 22+.

```bash
npm install
cp .dev.vars.example .dev.vars        # optional; local defaults work without it
npm run db:migrate:local              # create the local D1 tables
npm run db:seed:local                 # the initial portfolio (only into an empty DB)
npm run admin:create -- --email denis@lwkstudio.com --name "Denis Řezníček" --person denis
npm run admin:create -- --email ondrej@lwkstudio.com --name "Ondřej Jansa" --person ondrej
npm run dev:all                       # API + frontend in one terminal
```

`npm run dev:all` applies pending migrations, then starts:

- the Worker with `wrangler dev` on <http://localhost:8787> (API, local D1 + R2, emails to the outbox)
- Vite on <http://localhost:5173> with hot reload; it proxies `/api` to the Worker

Open <http://localhost:5173>. The admin is at <http://localhost:5173/admin/login>.
`admin:create` asks for the password (at least 12 characters).

**Emails locally:** nothing is sent. Contact messages, booking confirmations, audit results and
client-zone login links are stored in the local `mail_outbox` table. Read them in the admin under
**Odeslané e-maily** (rendered HTML and plain text, links clickable), so you can try the client
zone login end to end. The Worker log also prints a one-line summary of each email.

Other ways to run it:

| Command | What it does |
|---|---|
| `npm run dev` | Vite only (needs the API running for `/api`) |
| `npm run dev:api` | Worker only, `http://localhost:8787` |
| `npm run dev:worker` | Production-like: builds the app and lets the Worker serve it with per-page meta tags, on `http://localhost:8787` |
| `npm run db:reset:local` | Wipe the local database, migrate and seed again (keeps R2 files; admins are wiped too) |

Local data lives in `.wrangler/state/` (git-ignored). Delete that folder to start from zero.

## Settings

Non-secret settings are `vars` in `wrangler.jsonc`; secrets are `wrangler secret put` in
production and `.dev.vars` locally (see `.dev.vars.example`). The `dev:*` scripts always force
`ENVIRONMENT=development` and `MAIL_DRIVER=outbox`.

| Variable | Where | Purpose |
|---|---|---|
| `SESSION_SECRET` | secret | Signs admin and client sessions (≥ 32 chars). Required in production; a built-in value is used in development |
| `MAIL_DRIVER` | var | `outbox` (store only, the local default) or `resend` (production) |
| `RESEND_API_KEY` | secret | Resend API key, for `MAIL_DRIVER=resend` |
| `RESEND_FROM` | var | Sender, default `Lowkey Studio <studio@lwkstudio.com>` (domain must be verified in Resend) |
| `CONTACT_TO` | var | Where form submissions and booking notices go, default `studio@lwkstudio.com` |
| `SITE_URL` | var | Base URL in emails and client-zone links, default `https://lwkstudio.com` |
| `PAGESPEED_API_KEY` | secret | Google PageSpeed key for `/audit-webu`; without it only the basic checks run |
| `BOOKING_HOURS` / `BOOKING_WEEKDAYS` / `BOOKING_DAYS` / `BOOKING_LEAD_HOURS` | var | Call booking rule in Prague time (defaults `9-17`, `1-5`, `21`, `12`) |
| `ALLOWED_ORIGINS` | var | Comma-separated CORS origins (default lwkstudio.com, plus localhost in development) |
| `ENVIRONMENT` | var | `development` locally |

## Project layout

```
api/
  worker.ts          Worker entry: www redirect, /api, HTML pages with per-page meta, static files
  app.ts             all /api routes (public + admin)
  env.d.ts           bindings and variables
  lib/
    db.ts            drizzle over D1
    auth.ts          admin login (PBKDF2) and signed sessions
    crypto.ts        Web Crypto helpers (HMAC, PBKDF2, hashes)
    mail.ts          sendMail(): outbox or Resend
    contact.ts       contact form (+ booking a slot)
    booking.ts       15-minute call slots and bookings
    audit.ts         free web audit
    clientZone.ts    client zone (/api/klient/*) and its admin
    rateLimit.ts     D1-backed rate limiting
    pageMeta.ts      per-page <title>/meta/H1 in index.html
    content.ts       API shapes (src/lib/contract.ts) and input cleaning
    seedProjects.ts  the initial portfolio; seedData.ts inserts it
drizzle/schema.ts    database schema (SQLite)
migrations/          SQL migrations for `wrangler d1 migrations apply`
scripts/             create-admin, seed, prerender (Node, run with tsx)
src/lib/contract.ts  the API contract shared by the Worker and the app
src/                 the React app
```

## Database changes

1. Edit `drizzle/schema.ts`.
2. `npm run db:generate` writes a new SQL file into `migrations/`.
3. `npm run db:migrate:local` (and `db:migrate:remote` when deploying). Commit the migration.

## API (short)

Public: `GET /api/projects`, `GET /api/projects/:idOrSlug`, `GET /api/blog?lang=cs|en`,
`GET /api/blog/:slug?lang=`, `GET /api/images/:key`, `POST /api/contact`, `GET /api/booking/slots`,
`POST /api/booking`, `POST /api/audit`, `POST /api/audit/email`, client zone under `/api/klient/*`.
Shapes are in `src/lib/contract.ts`. Admin endpoints are listed in [ADMIN_SETUP.md](ADMIN_SETUP.md).

## Scripts

| Command | What it does |
|---|---|
| `npm run build` | Type-check (app + worker), build into `dist/` and pre-render the pages into `dist/_pre/` |
| `npm run deploy` | Build and `wrangler deploy` (see [DEPLOY.md](DEPLOY.md)) |
| `npm run db:generate` | New migration from `drizzle/schema.ts` |
| `npm run db:migrate:local` / `db:migrate:remote` | Apply migrations |
| `npm run db:seed:local` / `db:seed:remote` | Initial portfolio, only into an empty projects table |
| `npm run admin:create -- …` | Create an admin or reset a password (`--remote` for production) |
| `npm run lint` | ESLint |

## Deployment

Not deployed yet. When it is time, see [DEPLOY.md](DEPLOY.md).
