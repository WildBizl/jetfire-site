# Jetfire Apps website

The public site for jetfireapps.com, built the same way as Vermilion Sky Media and Black River Aerials:

- **Plain HTML, CSS and JavaScript** in `public/`. There is no build step: what's in `public/` is what's served.
- **A Cloudflare Worker** (`worker/`) serves the site and handles the project request form at `/api/quote`.
- **Cloudflare D1** stores every request in a `leads` table.
- **Turnstile** blocks form spam. **Resend** emails each new request to you. Email is optional; requests are stored either way.

## Project layout

```
public/
  index.html       the page
  css/styles.css   all styling
  js/projects.js   your project list (edit this to show your work)
  js/main.js       menu, project filters and the request form
  img/             logo, footer badge, favicon and link-preview image
worker/            Worker: serves the site, handles /api/quote
migrations/        D1 database schema
wrangler.jsonc     Worker settings: database, notification emails
```

## Before launch: content to replace

Search `public/` for `TODO` to find each one.

| What | Where |
|---|---|
| Your real projects and screenshots (the "Sample projects shown" note disappears once no project has `sample: true`) | `public/js/projects.js`, screenshots in `public/img/projects/` |
| Hero numbers: 40+ products, 4.9★ rating, 6 weeks. Use real figures or remove them | `public/index.html` |
| Contact email hello@jetfireapps.com | `public/index.html` (footer), `public/js/main.js` (form error), `wrangler.jsonc` (`NOTIFY_TO`) |
| Turnstile site key (the current one is Cloudflare's always-pass test key) | `public/index.html` |
| Domain, if it isn't jetfireapps.com | `public/index.html` (`og:image`, `og:url`, canonical link), `wrangler.jsonc` (`NOTIFY_FROM`) |

## Run it locally

Requires Node 22+.

```sh
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev                # http://localhost:8787, form included
```

Without `RESEND_API_KEY` in `.dev.vars`, requests are saved to the local database but not emailed. To see them:

```sh
npx wrangler d1 execute jetfire-leads --local --command "SELECT * FROM leads"
```

## First deploy (one time)

This site belongs in the same Cloudflare account as Vermilion Sky Media and Black River Aerials.

1. **Add the domain to Cloudflare.** Add `jetfireapps.com` to the account. Cloudflare shows two nameservers. At your domain registrar, switch the domain to those nameservers. Wait for Cloudflare to show the domain as Active.
2. **Log in from this folder.** Run `npx wrangler login`.
3. **Create the database.**
   ```sh
   npx wrangler d1 create jetfire-leads
   ```
   Copy the `database_id` it prints into `wrangler.jsonc`, then run `npm run db:migrate:remote`.
4. **Set up Turnstile.** In the Cloudflare dashboard, open Turnstile and add a widget for `jetfireapps.com`.
   - Put the **site key** in `public/index.html` (search for `data-sitekey`).
   - Store the **secret key** with `npx wrangler secret put TURNSTILE_SECRET`.
5. **Set up email (recommended).** In Resend, add and verify `jetfireapps.com` (it gives you DNS records to add in Cloudflare), create an API key, then run `npx wrangler secret put RESEND_API_KEY`. Requests are emailed to `NOTIFY_TO` in `wrangler.jsonc`, with reply-to set to the client.
6. **Deploy.**
   ```sh
   npm run deploy
   ```
   In the Worker's settings, under **Domains & Routes**, add `jetfireapps.com` and `www.jetfireapps.com` as custom domains.

To deploy automatically on every push to GitHub, connect this repo to the Worker under **Settings → Builds**. Leave the build command empty and use `npx wrangler deploy` as the deploy command.

The Cloudflare Workers and Pages app on GitHub must also have access to this repository (GitHub → Settings → Applications → Cloudflare Workers and Pages → Configure → Repository access). Without it, pushes don't start builds.

## Your hello@ inbox

The site only *shows* hello@jetfireapps.com. To receive mail there, use either **Cloudflare Email Routing** (free; forwards to your personal inbox) or a mailbox provider such as iCloud+ custom domain, Google Workspace or Zoho. Both use the domain's MX records, so pick one.

## Reading project requests

```sh
npx wrangler d1 execute jetfire-leads --remote --command "SELECT id, created_at, name, email, project_type, budget, status FROM leads ORDER BY id DESC LIMIT 20"
```

You can also browse the table in the Cloudflare dashboard under **D1**.

## Adding a project

Open `public/js/projects.js`. Each entry has a name, type (`app` or `web`), a short label, an optional result, a one-sentence description and either a screenshot (`image`) or two colors for a drawn placeholder screen. The comment at the top of the file explains each field.
