# Coyote Café PWA

A full-stack café ordering, table reservation, and Kitchen Display System (KDS) web application built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS**, and **Supabase (Auth + PostgreSQL + Row-Level Security)**.

---

## Tech Stack

- **Framework:** Next.js `16.5.1`, React `19.3.1`, TypeScript `5`
- **Styling & UI:** Tailwind CSS `3.4`, Radix UI (`Label`, `Slot`), Framer Motion, Lucide React, `react-hot-toast`
- **State Management:** Zustand (`src/hooks/useCart.ts`)
- **Backend & Database:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`) on PostgreSQL 17, with Prisma schema (`prisma/schema.prisma`) aligned to PostgreSQL
- **Security & Validation:** `zod`, `zxcvbn`, `rate-limiter-flexible`, custom Next.js security headers & CSP, Supabase RLS + Postgres triggers + atomic RPC
- **Testing & Linting:** Jest (`ts-jest`), ESLint `9` (`eslint-config-next`)

---

## Project Structure

```text
coyote-cafe-pwa/
├── next.config.ts                     # Security headers, CSP, image domains, root config
├── jest.config.ts                     # Jest + ts-jest configuration
├── prisma/
│   ├── schema.prisma                  # PostgreSQL reference schema
│   └── seed.js                        # Env-driven seed helper
├── supabase/
│   ├── schema.sql                     # Full PostgreSQL schema, RLS, triggers, RPC
│   └── migrations/
│       ├── 20240130000000_enable_rls.sql
│       ├── 20261215000000_hardened_rls.sql
│       ├── 20261215010000_atomic_orders.sql
│       └── 20261215020000_lockdown_grants_and_definer_funcs.sql
└── src/
    ├── middleware.ts                  # Route protection & Supabase session refresh
    ├── __tests__/
    │   └── security.test.ts           # Validation, state-machine, and rate-limit tests
    ├── app/
    │   ├── actions.ts                 # Admin-only updateOrderStatus Server Action
    │   ├── error.tsx                  # Global client error boundary
    │   ├── not-found.tsx              # Custom 404 page
    │   ├── manifest.ts                # Web App Manifest (/manifest.webmanifest)
    │   ├── (shop)/
    │   │   ├── layout.tsx             # Shop shell with AppHeader & Footer
    │   │   ├── loading.tsx            # Shop loading state
    │   │   ├── menu/page.tsx          # Dynamic menu catalog & add-to-cart
    │   │   ├── reservations/page.tsx  # Live table reservation form
    │   │   └── account/page.tsx       # User order history & upcoming reservations
    │   ├── admin/page.tsx             # ADMIN-only Kitchen Display System (KDS)
    │   ├── dashboard/page.tsx         # Authenticated cafe home & quick navigation
    │   ├── login/                     # Email/password sign-in (Supabase Auth)
    │   ├── register/                  # Dual-mode registration (Email/Password + Phone OTP)
    │   └── api/
    │       ├── auth/register/route.ts # Rate-limited Supabase signUp endpoint
    │       ├── menu/route.ts          # Cached, rate-limited public menu API
    │       ├── orders/route.ts        # Authenticated, atomic order placement API
    │       ├── reservations/route.ts  # Authenticated table reservation GET/POST API
    │       └── seed/route.ts          # Dev + ADMIN + secret-gated menu seed endpoint
    ├── components/
    │   ├── admin/AdminOrderCard.tsx   # KDS order card & status transition buttons
    │   ├── features/
    │   │   ├── AppHeader.tsx          # Sticky navbar + mobile drawer + cart trigger
    │   │   └── CartSidebar.tsx        # Slide-over cart, dine-in/takeaway, checkout
    │   └── ui/                        # Reusable UI primitives, Hero, Footer, MenuItemCard
    ├── hooks/useCart.ts               # Zustand shopping cart store
    ├── lib/
    │   ├── auth/session.ts            # getAuthenticatedProfile, requireAuth, requireAdmin
    │   ├── security/rate-limit.ts     # rate-limiter-flexible limiters & IP extraction
    │   ├── supabase/                  # SSR server, browser, and middleware Supabase clients
    │   └── validations.ts             # Zod schemas, zxcvbn password policy, state machine
    └── types/zxcvbn.d.ts
```

---

## Routes & API Endpoints

### Pages
| Route | Access | Description |
| :--- | :--- | :--- |
| `/` | Public | Redirects to `/login` |
| `/login` | Public (redirects if signed in) | Email & password sign-in via Supabase Auth |
| `/register` | Public (redirects if signed in) | Registration via **Email & Password** or **Phone OTP** |
| `/menu` | Public | Dynamic menu grouped by category with Cart Sidebar checkout |
| `/dashboard` | Authenticated (`ACTIVE`) | Authenticated landing page linking to menu, reservations, and account |
| `/reservations` | Authenticated (`ACTIVE`) | Table reservation booking persisted to PostgreSQL |
| `/account` | Authenticated (`ACTIVE`) | Order history with line items and upcoming reservations |
| `/admin` | `ADMIN` only (`ACTIVE`) | Kitchen Display System (KDS) for managing live order statuses |
| `/manifest.webmanifest` | Public | PWA Web App Manifest |

### API Routes & Server Actions
| Endpoint / Action | Auth & Rate Limit | Purpose |
| :--- | :--- | :--- |
| `POST /api/auth/register` | IP rate-limited (5 / 15 min) | Validates input + `zxcvbn` password score >= 3 and registers via `supabase.auth.signUp` |
| `GET /api/menu` | Public, IP rate-limited (120 / min), cached (`s-maxage=60`) | Fetches categories & items from PostgreSQL |
| `POST /api/orders` | Active user + rate-limited (20 / min) | Validates item UUIDs & quantities (`1..50`), calculates prices server-side via `create_order_with_items` RPC |
| `GET /api/reservations` | Active user | Lists signed-in user's reservations |
| `POST /api/reservations` | Active user + rate-limited (10 / 15 min) | Books future reservation (`1..20` guests) |
| `POST /api/seed` | `NODE_ENV=development` + `ADMIN` + `x-seed-secret` | Seeds sample menu categories/items in development |
| `updateOrderStatus` | `ADMIN` only (Server Action) | Enforces valid transitions: `PENDING -> COOKING \| CANCELLED`, `COOKING -> COMPLETED \| CANCELLED` |

---

## Database & Security Architecture

### PostgreSQL Schema (`public`)
Tables: `users`, `menu_categories`, `menu_items`, `carts`, `cart_items`, `orders`, `order_items`, `payments`, `reservations`, `reviews`, `inventory_items`.

### Hardened Security Controls
- **Authentication & RBAC:**
  - Verified server-side via `supabase.auth.getUser()` and `public.users` (`role`, `status`) in both `src/middleware.ts` and `src/lib/auth/session.ts` (`requireAuth`, `requireAdmin`).
  - `BLOCKED` accounts are denied access and signed out.
  - Open-redirect protection on `/login` `redirectTo` targets.
- **Database Row-Level Security & Triggers:**
  - RLS enabled on all 11 tables using `(SELECT auth.uid())` policies.
  - `private.is_admin()` (`SECURITY DEFINER` in a non-API `private` schema) checks active admin status.
  - `public.prevent_user_privilege_escalation()` trigger blocks non-admin modifications to `role` or `status`.
  - `public.handle_new_user()` trigger on `auth.users` provisions `public.users` rows with `role = 'CUSTOMER'` and `status = 'ACTIVE'`.
  - `public.create_order_with_items()` executes order + line-item creation inside a single Postgres transaction using `FOR SHARE` locks and authoritative `menu_items.price`.
  - Direct `anon` grants are revoked on all private tables; `EXECUTE` on trigger functions is revoked from API roles.
- **HTTP Headers & Input Hardening (`next.config.ts`):**
  - `poweredByHeader: false`
  - `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-DNS-Prefetch-Control: off`.
  - Strong password enforcement (`zxcvbn` score >= 3, length 8–128) and `rate-limiter-flexible` throttling on login, registration, OTP send/verify, orders, reservations, and menu reads.

---

## Getting Started

### 1. Prerequisites
- Node.js 20+ and npm
- A Supabase project (PostgreSQL + Auth)

### 2. Environment Variables
Copy `.env.example` to `.env.local` (and `.env` if using Prisma CLI) and populate your values:

```env
NEXT_PUBLIC_SUPABASE_URL="https://<your-project-ref>.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<your-supabase-anon-key>"

# Optional: PostgreSQL connection string for Prisma CLI
DATABASE_URL=""

# Optional: Development-only seeding
SEED_ADMIN_EMAIL="admin@example.com"
SEED_ADMIN_PASSWORD=""
SEED_SECRET=""
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Apply Database Schema & Migrations
Run the SQL migrations in `supabase/migrations/` in order (or `supabase/schema.sql` for a fresh database) via the Supabase Dashboard SQL Editor or Supabase CLI.

### 5. Promote an Admin Account
New users default to `role = 'CUSTOMER'`. To grant KDS access (`/admin`) to a user, run in the Supabase SQL Editor (as `postgres` / service role):

```sql
UPDATE public.users
SET role = 'ADMIN'
WHERE email = 'your-admin@example.com';
```

### 6. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Next.js dev server (`npx next dev --webpack` if Windows/OneDrive blocks Turbopack junction points) |
| `npm run build` | Builds production bundle (`npx next build --webpack` on Windows/OneDrive if needed) |
| `npm start` | Starts the production server |
| `npm run lint` | Runs ESLint across the repository |
| `npm test` | Runs Jest unit & security tests (`src/__tests__/security.test.ts`) |
| `npx tsc --noEmit` | Runs TypeScript strict type checking |
