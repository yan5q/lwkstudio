# Deploying to Cloudflare

> Local development comes first and needs none of this (see README.md). These steps are for
> when the site goes live. Nothing below has been run yet; `wrangler.jsonc` still holds
> placeholders.

One Worker named `lwkstudio` serves everything: `/api/*` (Hono), HTML pages (index.html with
each page's own meta tags) and the static files from `./dist`. Data is in D1 (`DB`), uploads in
R2 (`IMAGES`), email goes through Resend.

## 1. Log in and create the resources

```bash
npx wrangler login
npx wrangler d1 create lwkstudio                 # prints database_id
npx wrangler r2 bucket create lwkstudio-images
```

Put the printed `database_id` into `wrangler.jsonc` in place of `REPLACE_WITH_D1_ID` (and the
bucket name if you chose another one).

## 2. Secrets

```bash
openssl rand -hex 32 | npx wrangler secret put SESSION_SECRET
npx wrangler secret put RESEND_API_KEY        # from resend.com
npx wrangler secret put PAGESPEED_API_KEY     # optional, Google Cloud key with PageSpeed Insights API
```

Non-secret settings are `vars` in `wrangler.jsonc`: `MAIL_DRIVER` is `resend` there,
`RESEND_FROM` is `Lowkey Studio <studio@lwkstudio.com>`, `CONTACT_TO` is
`studio@lwkstudio.com` (a placeholder company inbox; change it to the real one).

## 3. Email (Resend)

1. Add the domain `lwkstudio.com` in Resend and create the DNS records it asks for (SPF/DKIM)
   in the Cloudflare DNS of the zone.
2. Wait until Resend shows it as verified. Until then sending fails; each failure is visible in
   the admin under **Odeslané e-maily** with status *chyba* and the error.

## 4. Database

```bash
npm run db:migrate:remote
npm run db:seed:remote           # the initial portfolio, only if the projects table is empty
npm run admin:create -- --email denis@lwkstudio.com --name "Denis Řezníček" --person denis --remote
npm run admin:create -- --email ondrej@lwkstudio.com --name "Ondřej Jansa" --person ondrej --remote
```

## 5. Deploy and the domain

`lwkstudio.com` must be a zone in the same Cloudflare account. `wrangler.jsonc` declares both
`lwkstudio.com` and `www.lwkstudio.com` as custom domains; the Worker answers `www` with a 301 to
the apex.

```bash
npm run deploy      # build + wrangler deploy
```

Check it:

```bash
curl https://lwkstudio.com/api/projects
curl -I https://www.lwkstudio.com/        # 301 -> https://lwkstudio.com/
```

## Later changes

- Code: `npm run deploy`.
- Schema: `npm run db:generate`, commit the new file in `migrations/`, `npm run db:migrate:remote`, then deploy.
- Logs: `npx wrangler tail` or Workers → lwkstudio → Logs in the dashboard (observability is on).

## Old site data

The seeded projects' screenshots (from reznicek.xyz and jansa.dev) ship as static files in
`public/work/`, so `db:seed:remote` brings them along with no upload. Images added later in the
admin go to R2.
Denis's projects keep their old ids, so old `/project/<id>` links still resolve.
