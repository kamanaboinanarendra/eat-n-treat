# Eat N Treat — Premium 3D Interactive Food Ordering Platform

**Tagline:** *You Eat, We Treat.*

A full-stack commercial food ordering platform built with **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Three.js / React Three Fiber**, **PostgreSQL**, and **Prisma ORM**.

---

## Technology Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Three.js, React Three Fiber, Lucide React
- **Backend:** Next.js Route Handlers (REST APIs), Zod validation, `bcryptjs` + `jose` JWT HttpOnly sessions
- **Database:** PostgreSQL + Prisma ORM (`Category`, `Product`, `ProductVariant`, `ProductOption`, `Order`, `OrderItem`)
- **Forms & State:** React Hook Form + Zod resolver, React Context + `localStorage` cart persistence
- **Testing:** Vitest (unit/pricing tests) & Playwright (end-to-end desktop + mobile browser tests)

---

## Project Structure

```text
eat-n-treat/
├── prisma/
│   ├── schema.prisma          # Normalized PostgreSQL schema (integer paise pricing)
│   ├── seed.ts                # Seeds all 7 categories & 31 products
│   └── migrations/            # Prisma database migrations
├── public/images/food/        # Optimized studio .webp food photography (31 assets)
├── scripts/
│   └── hash-password.mjs      # CLI helper to generate ADMIN_PASSWORD_HASH
├── src/
│   ├── app/
│   │   ├── page.tsx           # Interactive 3D Hero Showcase + About + Contact
│   │   ├── menu/page.tsx      # Full searchable catalog page
│   │   ├── checkout/page.tsx  # Validated checkout & WhatsApp ordering
│   │   ├── order-success/     # Token-protected itemized order confirmation
│   │   ├── admin/page.tsx     # Protected Admin Dashboard
│   │   └── api/               # Public menu, order, WhatsApp & protected admin APIs
│   ├── components/            # Modular Navbar, FoodShowcase, Carousel, Cart, Admin, etc.
│   ├── config/site.ts         # Central public shop & contact configuration
│   ├── context/CartContext.tsx
│   ├── data/catalog.ts        # Authoritative seed catalog (7 categories, 31 items)
│   ├── lib/                   # Auth, CSRF guard, rate limiter, money & Zod schemas
│   ├── services/              # Server-side menu & order business logic
│   └── types/menu.ts
├── tests/
│   ├── unit/pricing.test.ts   # Catalog & server-side pricing validation tests
│   └── e2e/eat-n-treat.spec.ts
├── docker-compose.yml
├── .env.example
└── next.config.ts
```

---

## Prerequisites

- **Node.js** 20+ (`node -v`)
- **npm** 10+
- **PostgreSQL** 15+ (either local installation or Docker via `docker-compose.yml`)

---

## Installation & Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Start PostgreSQL (via Docker Compose, or point `DATABASE_URL` to your local PostgreSQL):**

   ```bash
   docker compose up -d
   ```

3. **Configure environment variables:**

   Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   Generate a strong `AUTH_SECRET`:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

   Generate your administrator password hash (never commit plain passwords):

   ```bash
   npm run admin:hash -- "YourStrongPassword123!"
   ```

   Update `.env` with `DATABASE_URL`, `AUTH_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD_HASH`.

4. **Update public shop contact details (when ready for production):**

   Edit `src/config/site.ts` to replace the demo WhatsApp number, phone, email, and Guntur shop address. WhatsApp ordering automatically stays disabled while the placeholder number `919000000000` is configured.

5. **Run database migrations and seed the 31 menu items:**

   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

---

## Running Locally

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.
Admin dashboard is available at `http://localhost:3000/admin`.

---

## Testing & Verification

Run TypeScript check, ESLint, and unit tests:

```bash
npm run typecheck
npm run lint
npm test
```

Run Playwright end-to-end tests (with the app running on `http://127.0.0.1:3000`):

```bash
npx playwright install chromium
npm run test:e2e
```

---

## Production Build & Deployment

Build and start the production server:

```bash
npm run build
npm run start
```

Before deploying to production (Vercel, Railway, Fly.io, or Docker):
1. Provision a managed PostgreSQL database and set `DATABASE_URL`.
2. Run `npm run db:deploy` and `npm run db:seed`.
3. Set `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `NEXT_PUBLIC_SITE_URL` in your hosting environment.
4. Configure real contact details in `src/config/site.ts`.
