# DevTech Website

Official website of the **DevTech** technology community — a bilingual (Azerbaijani / English) single-page site
presenting the community, its team, mentors, projects, activities, partners, and opportunities.

> **Architecture:** a single Next.js application. Content is static (typed, bilingual) and the contact form emails the
> site owner directly from a server route — **no separate backend, no database**. Designed to run at **0 AZN** on a
> free hosting platform. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Tech stack

| Layer | Technology |
|---|---|
| App | Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · next-intl |
| Content | Static typed data (`frontend/src/lib/content`) — no CMS, no database |
| Contact | Next.js route handler (`/api/v1/contact`) → [Resend](https://resend.com) email → owner's inbox |
| Hosting | Any free Next.js host (e.g. Vercel) |
| CI | GitHub Actions (lint, typecheck, tests, build) |

Exact pinned versions: [docs/ARCHITECTURE.md § 3](docs/ARCHITECTURE.md#3-pinned-versions).

## Repository layout

```
devtech-website/
├── frontend/            Next.js application — see frontend/README.md
├── docs/
│   ├── ARCHITECTURE.md  Architecture, pinned versions, roadmap, implementation status
│   ├── CONTENT-GUIDE.md How to update the static website content
│   ├── DEPLOYMENT.md    Deployment (Vercel), environment variables, troubleshooting
│   ├── DESIGN-SYSTEM.md Design tokens, components, accessibility rules
│   └── PRODUCT-STRATEGY.md, USER-PERSONAS.md, INFORMATION-ARCHITECTURE.md,
│       USER-JOURNEYS.md, UX-WIREFRAMES.md   Product & UX architecture (V1)
├── .github/             CI workflow, Dependabot
└── README.md
```

## Prerequisites

- Node.js 24 — see [frontend/README.md](frontend/README.md)

## Run locally

```bash
cd frontend
cp .env.example .env.local     # optional: set RESEND_API_KEY + CONTACT_TO_EMAIL to test real email delivery
npm install
npm run dev                    # http://localhost:3000  (redirects to /az or /en)
```

The site renders fully without any configuration. The contact form needs `RESEND_API_KEY` and `CONTACT_TO_EMAIL`
to actually deliver email; without them it reports a failure (it never fakes success).

## Quality checks

```bash
cd frontend
npm run lint
npm run typecheck
npm test
npm run build
```

## Configuration & secrets

- Every credential is an environment variable; only `frontend/.env.example` (placeholders) is committed. Real `.env*`
  files are git-ignored. Secrets live server-side only and are never exposed to the browser.
- See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for the full variable reference and the production setup.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Content guide](docs/CONTENT-GUIDE.md) — how to edit the static content
- [Deployment](docs/DEPLOYMENT.md)
- [Design system](docs/DESIGN-SYSTEM.md) — live preview at `/az/styleguide`
- Product & UX (V1): [Strategy](docs/PRODUCT-STRATEGY.md) · [Personas](docs/USER-PERSONAS.md) ·
  [Information architecture](docs/INFORMATION-ARCHITECTURE.md) · [User journeys](docs/USER-JOURNEYS.md) ·
  [Wireframes & responsive strategy](docs/UX-WIREFRAMES.md)

## Brand

The official DevTech logo is used as provided and stored in `frontend/public/brand/`. It is never recreated or modified.
