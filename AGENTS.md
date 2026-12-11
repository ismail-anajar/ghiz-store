# ghizlaneStore — Agent Quickstart

> This project is a full-stack e-commerce storefront and admin dashboard built with Next.js 16 (App Router), React 19, TypeScript 5, and Tailwind CSS 4.

## 🛠️ Essential Commands

| Command | Description |
|---|---|
| `npm install` | Install dependencies (once after clone) |
| `npm run dev` | Start development server (Turbopack at http://localhost:3000) |
| `npm run build` | Build production app + run type checking |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint (`eslint-config-next`) |

## 🌐 Environment Setup

1. **Copy `.env`** (the `.env` file is already committed with a sample `DATABASE_URL`; replace secrets for real use).
2. Required `.env` variables:
   - `DATABASE_URL` — PostgreSQL connection string (used by Prisma and the app)
   - `JWT_ACCESS_SECRET` — signs 15-minute access tokens (set outside local dev; app falls back to a hard-coded dev secret if omitted)
   - `JWT_REFRESH_SECRET` — signs 30-day refresh tokens; also checked by middleware

> **Never commit real secrets.** The `.env` file is gitignored in production flows; this repo's `.env` is a demo placeholder.

## 🗄️ Database & Prisma

| Action | Command |
|---|---|
| Generate Prisma client | `npx prisma generate` |
| Sync schema to database (prototyping) | `npx prisma db push` |
| Seed demo data | `npx prisma db seed` |
| Reset all data & reload seeds | Run `npx prisma db seed` (it deletes existing rows first) |

**Important:** This project has **no committed migration history**. It uses `prisma db push` for setup. For production, switch to `prisma migrate dev` / `prisma migrate deploy` so schema changes are versioned.

The Prisma client is available as `prisma` from `~/lib/prisma.ts`. It uses the `@prisma/adapter-pg` adapter for PostgreSQL.

## 🔐 Authentication Flow

- **Login:** `POST /api/v1/auth/login` → returns 15-min access token + sets `refreshToken` httpOnly cookie (30 days)
- **Refresh:** `GET /api/v1/auth/refresh` (called silently by `AuthContext` on mount and every 14 minutes)
- **Access token** is sent as `Authorization: Bearer <token>` header via `apiFetch` from `~/context/AuthContext.tsx`
- **Middleware** (`~/src/middleware.ts`) protects `/admin`, `/checkout`, and `/api/v1/admin/*` by verifying the refresh cookie and enforcing the `ADMIN` role
- If `JWT_REFRESH_SECRET` mismatches between app and middleware, admin routes will redirect to `/`
- **Demo accounts** (created by `prisma/seed.ts`):
  - Admin: `admin@ecommerce.com` / `admin123`
  - Customer: `customer@ecommerce.com` / `customer123`

**Gotcha:** Admin pages redirect to `/` if the signed-in user doesn't have the `ADMIN` role.

## 🎨 UI & Styling

- **Component library:** [shadcn/ui](https://ui.shadcn.com) — components live in `src/components/ui/`
- **Tailwind CSS 4** — config in `tailwind.config.mjs` (auto-detected) + custom color variables in `src/app/globals.css`
- **Base UI:** `@base-ui/react` v1.9.0 is also a dependency
- **Color palette** is defined as CSS custom properties in `src/app/globals.css` (e.g., `--color-orange-600`, `--color-zinc-950`)
- **RN** — `class-variance-authority` (cva) is used for component variants

**When adding new UI components:** Follow the shadcn/ui patterns in `src/components/ui/`. All new components should use `cn` from the `cn` package for className merging (re-exported from `~/lib/utils.ts`).

## 📁 Key Directory Ownership

| Directory | Purpose |
|---|---|
| `src/app/` | Next.js App Router pages and layout. Route segments: `(storefront pages)`, `admin`, `api/v1`, `layout.tsx`, `globals.css` |
| `src/components/` | React components (UI, forms, product card, hero slider, etc.) |
| `src/context/` | `AuthContext.tsx` — provides user state, token refresh, currency, and `apiFetch` |
| `src/lib/` | Shared utilities: `auth.ts`, `prisma.ts`, `currency.ts`, `currencies.ts`, `settings.ts`, `utils.ts` (cn re-export), `validations/` |
| `src/hooks/` | Custom hooks (e.g., `use-mobile.ts`) |
| `prisma/` | `schema.prisma` — data models, enums, relations; `seed.ts` — demo data |

## 📦 Package Boundaries

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI:** React 19, Tailwind CSS 4, lucide-react, @base-ui/react, shadcn/ui
- **Database:** PostgreSQL via Prisma 7 (`@prisma/client`, `@prisma/adapter-pg`)
- **Auth:** JWT (jsonwebtoken), bcryptjs, refresh cookie middleware
- **Validation:** Zod v4
- **Payments:** `stripe` v22 is installed but **not** currently used — checkout is a demo flow (Cash on Delivery + Card placeholder). Integrate a real provider before taking live orders.

## ⚠️ Gotchas & Operational Notes

| Symptom | Fix / Reminder |
|---|---|
| `@prisma/client has no exported member 'PrismaClient'` | Run `npx prisma generate` |
| `The table "public.settings" does not exist` | Run `npx prisma db push` |
| Login redirects back to `/login` | Check `JWT_REFRESH_SECRET` matches app + middleware; clear `refreshToken` cookie |
| Admin pages redirect to `/` | The signed-in user must have the `ADMIN` role (enforced by middleware) |
| Uploaded images disappear after deploy | Local uploads write to `public/uploads` — this does **not** work on read-only/serverless filesystems (Vercel). Use object storage (S3/Vercel Blob) for production. |
| `DATABASE_URL is not set` | Ensure `.env` is loaded; the app requires it for Prisma and the API |
| Type errors after adding env vars | Run `npm run build` to trigger TypeScript check |
| ESLint errors | Run `npm run lint`; this project uses `eslint-config-next` v9+ |
| Zod validation errors | Validation schemas live in `src/lib/validations/`. All API inputs should be validated with Zod. |

## 📦 Deployment Checklist

- [ ] Set strong `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (never use fallback values in prod)
- [ ] Provision a reachable PostgreSQL database with schema applied (`npx prisma db push` or migrations)
- [ ] If using local uploads (`public/uploads`): configure persistent storage (S3/Vercel Blob) — local files are ephemeral
- [ ] Add auth protection to the `/api/v1/upload` endpoint before going public
- [ ] Add database migrations before production schema changes
- [ ] Run `npm run build` then `npm run start` to verify the production build
- [ ] Set `NODE_ENV=production` (handled automatically by `next start`)

## 🔍 How to Investigate Issues

1. **Check the **.env** file — is `DATABASE_URL` set? Are JWT secrets present?
2. **Run `npx prisma generate`** if Prisma client feels stale.
3. **Run `npm run build`** — it type-checks and builds; errors will surface missing exports, Zod issues, etc.
4. **Check middleware** (`src/middleware.ts`) if auth/role checks fail.
5. **Check `src/context/AuthContext.tsx`** if auth state seems stuck (refresh token flow).
6. **Search `src/lib/`** for utilities related to currency, settings, or pricing.
7. **Refer to `README.md`** for full feature list, API overview, and demo accounts.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
