# Deployment

> **Status:** V2 simplified architecture. A single Next.js application — static content, a contact-form email route,
> **no backend server and no database**. Designed to run at **0 AZN** on a free Next.js host. Nothing is deployed yet;
> a real deploy (connecting the host and adding secrets) is a separate, explicitly approved step.

## 1. Architecture

```
Visitor ─► Next.js app (free host) ─┬─ static pages + content (src/lib/content)
                                     └─ POST /api/v1/contact (server route) ─► Resend API ─► owner's inbox
```

- No VPS, Docker, PostgreSQL, Caddy or SSH. The host builds from Git and serves the app.
- The contact route runs server-side; the Resend API key never reaches the browser.
- Content is static and typed (`frontend/src/lib/content`); changing it is a code edit + redeploy (no CMS — this was
  always the intended model). See [CONTENT-GUIDE.md](CONTENT-GUIDE.md).

## 2. Hosting (Vercel)

The app lives in the `frontend/` subdirectory, so set the project's **Root Directory** to `frontend`.

1. Create a Vercel project and connect the GitHub repository.
2. **Root Directory:** `frontend`. Framework preset: Next.js (auto-detected). Build/install commands are the defaults
   (`next build` / `npm install`).
3. Add the environment variables below (§4) for Production (and Preview if desired).
4. Deploy. Vercel builds on every push to the production branch and gives every branch/PR a preview URL.

> **Licensing note:** Vercel's **Hobby** (free) plan is for non-commercial use. For a community/non-profit site this is
> usually acceptable, but confirm it fits your situation; commercial use requires a paid plan. Netlify and Cloudflare
> Pages are free alternatives that permit commercial use if that matters.

TLS, CDN and HTTP→HTTPS are handled by the platform. Security/CSP headers are emitted by the app itself
(`next.config.ts` → `src/config/security-headers.ts`); HSTS is added by the platform.

## 3. Email delivery (Resend)

The contact route sends through [Resend](https://resend.com) over its REST API (no SDK dependency).

- Create a free Resend account **with the owner's inbox address** and generate an API key.
- Free tier: 100 emails/day, 3,000/month — ample for a contact form.
- **No domain required:** without a verified domain Resend sends only to your own account address, which is exactly
  the owner inbox (`CONTACT_TO_EMAIL`). The visitor's address is set as `Reply-To`, so the owner replies normally.
- To send from a custom address later, verify a domain in Resend and set `RESEND_FROM`.

## 4. Environment variables

Set these in the host's project settings (server-side; never prefixed `NEXT_PUBLIC_`). Template:
`frontend/.env.example`.

| Variable | Required | Purpose |
|---|---|---|
| `RESEND_API_KEY` | yes (for email) | Resend API key. Without it the contact form returns a failure (never a fake success). |
| `CONTACT_TO_EMAIL` | yes (for email) | Inbox that receives contact messages (the owner's Gmail). |
| `RESEND_FROM` | no | From address; defaults to `DevTech Contact <onboarding@resend.dev>` (works with no domain). |
| `SITE_URL` | recommended | Public canonical origin for SEO (canonical/hreflang, Open Graph, `sitemap.xml`, `robots.txt`, JSON-LD). Unset ⇒ no absolute URLs and `robots.txt` returns `Disallow: /`, so a preview is never indexed. |

Secrets are read only inside the server route and in metadata; they are never bundled into client code.

## 5. Contact endpoint behaviour (`POST /api/v1/contact`)

Implemented in `frontend/src/app/api/v1/contact/route.ts`. Mirrors the previous API contract so the browser client is
unchanged:

- Validation (shared with the client, `src/lib/validation/contact.ts`): full name 2–100, valid email ≤ 254, subject
  3–150 (line breaks stripped — no email-header injection), message 10–5000; lengths counted in Unicode code points.
- **Honeypot:** a filled hidden `website` field ⇒ `202` with nothing sent (a bot cannot tell).
- **Rate limit:** 3 per 10 minutes and 10 per day per client IP (in-memory). On serverless this is best-effort
  (per-instance); Resend's daily cap is the hard backstop. For strict global limits, back it with a shared store
  (e.g. a free KV) — not required at this scale.
- **Body limit:** 16 KB.
- Responses: `202` accepted · `400 {errors:[{field,code}]}` · `429` with `Retry-After` · `413` too large · `502` when
  email is not configured or Resend fails. Internal errors and the API key are never exposed to the visitor.

## 6. Verification after deploy

```bash
curl -sI  https://<site>/az                         # 200, CSP + nosniff headers
curl -sI  https://<site>/en                         # 200
curl -s    https://<site>/robots.txt                # Allow: /, Disallow: /api/, Sitemap: … (once SITE_URL is set)
curl -s    https://<site>/sitemap.xml               # /az and /en with hreflang
# Contact (expect 202; check the owner inbox):
curl -s -o /dev/null -w "%{http_code}\n" -X POST https://<site>/api/v1/contact \
  -H "Content-Type: application/json" \
  --data '{"fullName":"Test User","email":"you@example.com","subject":"Hello","message":"A test message.","locale":"az","website":""}'
```

Also submit the form in both languages from the browser and confirm the message arrives.

## 7. Rollback & recovery

- **Rollback:** the host keeps previous deployments; promote the last good one (Vercel: "Promote to Production" /
  "Instant Rollback"). Or revert the commit and push.
- **No data to back up:** there is no database. Contact messages are delivered to the owner's inbox (and retained
  there); Resend also keeps a sending log in its dashboard. A message that fails to send is not stored — the visitor
  is shown an error and can retry.

## 8. Troubleshooting

| Symptom | Likely cause | Action |
|---|---|---|
| Contact form shows the failure banner | `RESEND_API_KEY`/`CONTACT_TO_EMAIL` unset, or Resend rejected the send | set the env vars; check the Resend dashboard logs and daily quota |
| Email not arriving but no error | delivered to spam, or wrong `CONTACT_TO_EMAIL` | check spam; verify the address; consider verifying a domain + `RESEND_FROM` |
| No indexing / empty `sitemap.xml` | `SITE_URL` unset or not a valid `http(s)` URL | set `SITE_URL` and redeploy |
| Build fails on the host | Root Directory not set to `frontend` | set it in the project settings |
| `429` from the contact route under light use | shared IP hitting the limiter | expected protection; raise the limits in the route if needed |

## 9. Continuous integration

`.github/workflows/ci.yml` runs frontend lint, type check, tests and `next build` on every push and PR. Deployment is
handled by the host's own Git integration, not by GitHub Actions. Dependabot (`.github/dependabot.yml`) opens weekly
npm and GitHub-Actions update PRs.
