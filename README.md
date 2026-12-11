# ghizlaneStore

A full-stack e-commerce storefront and admin dashboard built with the Next.js App Router. It includes a customer-facing shop (catalog, cart, checkout, orders, account) and an admin console for managing products, categories, orders, customers, and site-wide settings.

> **Note:** Checkout is a demo flow. Payment details are recorded with the order but no real payment is charged (see [Payment flow](#payment-flow)).

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Turbopack) |
| UI | React 19, TypeScript 5, Tailwind CSS 4, lucide-react |
| Database | PostgreSQL with [Prisma 7](https://www.prisma.io) (`@prisma/adapter-pg`) |
| Auth | JWT access tokens + httpOnly refresh cookie, bcryptjs password hashing |
| Validation | Zod (auth endpoints) |
| Package manager | npm (lockfile committed) |

## Features

### Storefront
- Editorial home page with configurable hero banners, manually curated featured products, and lifestyle sections
- Product catalog at `/shop` with search, category/price filters, sorting, and pagination
- Product detail pages with variants, stock, and customer reviews
- Cart persisted in `localStorage` (guest-friendly)
- Checkout with saved addresses, tax/shipping calculation, and order placement
- Order history and account/profile management
- Content pages: About, Contact, FAQ, Shipping, Payments, Privacy, Returns, Terms

### Admin console (`/admin`)
- Dashboard with sales and catalog summaries
- Product CRUD with image upload, variants, and homepage featured curation
- Category management
- Order management with status updates
- Customer management
- Site settings: branding, logo/favicon, SEO metadata, footer, social links, currency, and hero banners

### Platform
- Role-based access control (`CUSTOMER` / `ADMIN`) enforced by middleware and the admin layout
- Server-side site settings with safe fallbacks when the database is unreachable
- Currency formatting across 160+ currencies
- Automatic access-token refresh (14-minute interval; 15-minute token lifetime)

## Requirements

- **Node.js 20.9+** (Next.js 16 minimum)
- **npm 10+**
- A **PostgreSQL** database (local, Neon, Supabase, etc.)

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
# Required — PostgreSQL connection string
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=verify-full"

# Strongly recommended — used to sign JWTs
JWT_ACCESS_SECRET="replace-with-a-long-random-string"
JWT_REFRESH_SECRET="replace-with-a-different-long-random-string"
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection used by Prisma and the app |
| `JWT_ACCESS_SECRET` | Recommended | Signs 15-minute access tokens |
| `JWT_REFRESH_SECRET` | Recommended | Signs 30-day refresh tokens and is used by middleware |

> If the JWT secrets are omitted, the app falls back to hard-coded development secrets. Always set them outside local development.

### 3. Set up the database

```bash
# Generate the Prisma client
npx prisma generate

# Create the schema in the database
npx prisma db push

# Load demo users, categories, products, reviews, and settings
npx prisma db seed
```

> The project has no committed migration history and uses `prisma db push` for setup. For production, switch to `prisma migrate dev` / `prisma migrate deploy` so schema changes are versioned.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

Created by `prisma/seed.ts`:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@ecommerce.com` | `admin123` |
| Customer | `customer@ecommerce.com` | `customer123` |

Change or remove these accounts before deploying.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server (Turbopack) |
| `npm run build` | Create a production build and run type checking |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint (`eslint-config-next`) |

Useful Prisma commands:

```bash
npx prisma generate       # Regenerate the client after schema changes
npx prisma db push        # Sync the database schema (prototyping)
npx prisma studio         # Browse data in Prisma Studio
npx prisma db seed        # Reset demo data (deletes existing rows first)
```

## Project structure

```text
.
├── prisma/
│   ├── schema.prisma          # Data models, enums, and relations
│   └── seed.ts                # Demo users, catalog, reviews, and settings
├── public/
│   └── uploads/               # Images uploaded through the admin (runtime)
├── src/
│   ├── app/
│   │   ├── (storefront pages) # /, /products/[slug], /cart, /checkout, /orders, ...
│   │   ├── admin/             # Admin console pages and layout
│   │   ├── api/v1/            # REST API route handlers
│   │   ├── layout.tsx         # Root layout, fonts, metadata, AuthProvider
│   │   └── globals.css        # Tailwind entry point
│   ├── components/            # Header, Footer, ProductCard, HeroSlider, forms, ...
│   ├── context/
│   │   └── AuthContext.tsx    # Auth state, token refresh, currency, apiFetch
│   ├── lib/
│   │   ├── auth.ts            # Password hashing and JWT helpers
│   │   ├── currency.ts        # Price formatting
│   │   ├── currencies.ts      # Supported currency list
│   │   ├── prisma.ts          # Prisma client singleton with PG adapter
│   │   └── settings.ts        # Site settings loader with fallbacks
│   └── middleware.ts          # Route protection and role checks
├── next.config.ts
├── prisma.config.ts           # Prisma 7 config (datasource URL, seed command)
└── package.json
```

## Routes

### Public pages

| Route | Description |
| --- | --- |
| `/` | Editorial home with hero banners and featured products |
| `/shop` | Full catalog with search, filters, sorting, and pagination |
| `/products/[slug]` | Product detail with variants and reviews |
| `/cart` | Cart |
| `/checkout` | Checkout (requires login) |
| `/orders` | Order history (requires login) |
| `/account` | Profile management (requires login) |
| `/login`, `/register` | Authentication |
| `/about-us`, `/contact-us`, `/faq`, `/shipping`, `/payments`, `/privacy`, `/cancellation-returns`, `/terms-of-uses` | Informational pages |

### Admin pages (ADMIN role only)

| Route | Description |
| --- | --- |
| `/admin` | Dashboard |
| `/admin/products`, `/admin/products/new`, `/admin/products/[id]` | Product management |
| `/admin/categories` | Category management |
| `/admin/orders` | Order management |
| `/admin/customers` | Customer management |
| `/admin/settings` | Site settings |

## API overview

All endpoints live under `/api/v1`. Responses are JSON. Errors use:

```json
{ "error": { "code": "OPTIONAL_CODE", "message": "Human-readable message" } }
```

Protected endpoints expect an `Authorization: Bearer <accessToken>` header. Admin endpoints also require the refresh cookie checked by middleware.

### Auth

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Create an account |
| `POST` | `/api/v1/auth/login` | Sign in; returns an access token and sets the refresh cookie |
| `POST` | `/api/v1/auth/logout` | Clear the refresh cookie |
| `POST` | `/api/v1/auth/refresh` | Exchange the refresh cookie for a new access token |
| `GET` | `/api/v1/auth/me` | Current user |
| `PUT` | `/api/v1/auth/me` | Update name, email, or password |

### Catalog

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/v1/products` | List/search/filter active products |
| `GET` | `/api/v1/products/[slug]` | Product detail |
| `GET` | `/api/v1/categories` | List categories |
| `GET` | `/api/v1/settings` | Public site settings |

### Customer

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET`, `POST` | `/api/v1/addresses` | List / create addresses |
| `PUT`, `DELETE` | `/api/v1/addresses/[id]` | Update / delete an address |
| `GET`, `POST` | `/api/v1/orders` | List / place orders |

### Utility

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/v1/upload` | Upload an image to `public/uploads` (used by the admin product and settings forms) |

> The upload endpoint does not perform its own authentication check. Protect it before exposing the app publicly.

### Admin

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET`, `POST` | `/api/v1/admin/products` | List / create products |
| `GET`, `PUT`, `DELETE` | `/api/v1/admin/products/[id]` | Read / update / delete a product |
| `POST` | `/api/v1/admin/categories` | Create a category |
| `PUT`, `DELETE` | `/api/v1/admin/categories/[id]` | Update / delete a category |
| `GET` | `/api/v1/admin/orders` | List orders |
| `PUT` | `/api/v1/admin/orders` | Update order status |
| `GET` | `/api/v1/admin/customers` | List customers |
| `PUT`, `DELETE` | `/api/v1/admin/customers/[id]` | Update / delete a customer |
| `POST` | `/api/v1/admin/settings` | Save site settings |

## Authentication flow

1. `POST /api/v1/auth/login` verifies the password and returns a **15-minute access token** in the response body.
2. It also sets a **30-day `refreshToken` cookie** (`httpOnly`, `secure` in production).
3. The client keeps the access token in memory and sends it as `Authorization: Bearer ...`.
4. `AuthContext` silently refreshes on load and every 14 minutes.
5. `src/middleware.ts` verifies the refresh cookie for `/admin`, `/checkout`, and `/api/v1/admin/*`, and enforces the `ADMIN` role.

## Data model

| Model | Purpose |
| --- | --- |
| `User` | Customers and admins (email unique, bcrypt password hash, role) |
| `Address` | Shipping addresses owned by users |
| `Category` | Hierarchical categories (self-relation via `parentId`) |
| `Product` | Catalog item with price, stock, images (JSON), brand, active flag |
| `ProductVariant` | Optional SKU-level variants with price delta and stock |
| `Cart` / `CartItem` | Schema support for server-side carts (the storefront currently keeps the cart in `localStorage`) |
| `Order` / `OrderItem` | Orders with price/name snapshots and status history |
| `Review` | One review per user per product |
| `VerificationToken` | Email verification tokens |
| `PasswordResetToken` | Password reset tokens |
| `Setting` | Key/value site configuration |

## Payment flow

Checkout offers **Cash on Delivery** and **Credit/Debit Card**. Both create a `PENDING` order; the selected method and a shipping-address snapshot are serialized into the `stripePaymentIntentId` column for display in the admin and order history. **No payment provider is contacted and no card data is collected.** The `stripe` package is installed but not currently used — integrate a real provider before taking live orders.

## Deployment notes

- Build and run with `npm run build` then `npm run start`.
- A reachable PostgreSQL database with the schema applied is required for the catalog and settings to render. Run `npx prisma db push` (or migrations) before building or starting the app.
- Admin uploads are written to `public/uploads` on the local filesystem. This does **not** work on read-only/serverless filesystems (for example, Vercel) — use object storage such as S3 or Vercel Blob for production.
- Set strong `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values.
- Add authentication to the upload endpoint and add database migrations before production use.

## Next.js configuration

`next.config.ts` currently contains:

```ts
const nextConfig: NextConfig = {
  devIndicators: false,
  experimental: {
    agentUpgrade: "latest",
  },
};
```

- `devIndicators: false` hides the development indicator overlay.
- `experimental.agentUpgrade: "latest"` controls upgrade reminders for coding agents and the default policy for `next upgrade --agent`.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `@prisma/client has no exported member 'PrismaClient'` | Run `npx prisma generate` |
| `The table "public.settings" does not exist` | Run `npx prisma db push` |
| Login redirects back to `/login` | Check `JWT_REFRESH_SECRET` is the same for the app and middleware; clear the `refreshToken` cookie |
| Admin pages redirect to `/` | The signed-in user must have the `ADMIN` role |
| Uploaded images disappear after deploy | Local uploads are ephemeral; configure persistent object storage |
#   s t o r e  
 #   g h i z - s t o r e  
 