# Kerem Düz — Full-Stack Portfolio

[Live site](https://www.keremduz.com) · [Repository](https://github.com/KeremDuz/kerem_personal_portfolio)

An interactive bilingual portfolio for projects, experience, certifications,
GitHub activity, technical writing, and travel memories. The public site is
server-rendered with Next.js; an authenticated Express API manages content,
analytics, and media uploads (Cloudflare R2).

## Stack

- Next.js 16, React 19, TypeScript, and next-intl
- Tailwind CSS, Framer Motion, and Three.js/react-globe.gl
- Express, Neon Postgres, and Zod
- HTTP-only JWT admin sessions, Helmet, CORS, and rate limiting
- Admin media uploads stored in Cloudflare R2

See [ARCHITECTURE.md](./ARCHITECTURE.md) for boundaries and migration decisions.

## Requirements

- Node.js 22 or newer
- npm 10 or newer

## Setup

```bash
git clone https://github.com/KeremDuz/kerem_personal_portfolio.git
cd kerem_personal_portfolio
npm run install:all
```

Copy `.env.example` to `.env` and replace every placeholder secret. Required
values are `JWT_SECRET`, `ANALYTICS_HASH_SALT`,
`ADMIN_USERNAME`, and `ADMIN_PASSWORD`.

The browser always uses the same-origin `/api` gateway (a Next.js rewrite), so
no CORS setup is needed for the site itself. The gateway target comes from
`BACKEND_API_URL` at build time.

## Deployment (Cloudflare Workers)

Both apps run on Cloudflare Workers, in one account. Node.js 22.18+ is needed
for the Cloudflare tooling.

**API — `backend/` → Worker `keremduz-api` at `api.keremduz.com`.** The Express
app runs on Workers through the Node.js HTTP layer and talks to Neon Postgres
over HTTP. Admin uploads go to the R2 bucket `keremduz-media` and are served at
`/api/media/<key>`. Config: [backend/wrangler.jsonc](backend/wrangler.jsonc).

```bash
cd backend
npx wrangler secret put DATABASE_URL         # Neon, pooled connection string
npx wrangler secret put JWT_SECRET
npx wrangler secret put ANALYTICS_HASH_SALT
npm run deploy
```

`npm run db:setup` creates the tables. `npm run db:import` copies the old
MongoDB Atlas data into Neon once (reads `MONGODB_URI` and `DATABASE_URL` from
`.env`, safe to re-run). Local check on the Workers runtime:
`npm run dev:worker` (reads `backend/.dev.vars`).

**Site — `frontend/` → Worker `keremduz-web`** via
[vinext](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/).
Config: [frontend/cloudflare.config.ts](frontend/cloudflare.config.ts),
build-time settings: [frontend/.env.cloudflare](frontend/.env.cloudflare).

```bash
cd frontend
npm run deploy:vinext
```

`npm run dev` / `next build` still work for local development. Static files must
stay under 25 MiB each (a Workers limit); large media belongs in R2.

Seed the admin user and initial content:

```bash
npm run seed
```

## Development

Start the API and frontend together. Without `DATABASE_URL` the API uses a
local Postgres (PGlite) in `backend/.pg-data`, so no database server is needed:

```bash
npm run dev
```

Or run them independently:

```bash
npm run dev:backend
npm run dev:frontend
```

- Site: `http://localhost:3000`
- Admin: `http://localhost:3000/admin`
- API health: `http://localhost:5000/api/health`

## Verification

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run media:audit
```

`npm run check` runs lint, both TypeScript checks, and the backend test suite.
The tests use Node's built-in runner and do not need a database.

## Security and privacy

- Admin sessions are stored in HTTP-only cookies, never local storage.
- Production cookies are Secure and use the `__Host-` prefix.
- Mutations require an AJAX-only header as a CSRF barrier.
- Visitor IP addresses are HMAC-hashed before persistence.
- Do Not Track and Global Privacy Control disable custom analytics events.
- Admin/auth responses are never cached; public reads use bounded CDN caching.
- Upload deletion is restricted to the `uploads/` prefix of the R2 bucket.

Never commit `.env`, database files, or service credentials.

## Media

Travel originals (about 570 MB) live in Cloudflare R2 and are served through
the API Worker; the site keeps its `/travel/...` URLs through a rewrite. Only
the small previews in `frontend/public/travel-thumbs` are in the repository.
See [ARCHITECTURE.md](./ARCHITECTURE.md#media-migration) for adding new media.
