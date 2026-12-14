# Feeror

_Forged for every day._ A fashion e-commerce platform for Bangladesh: customer storefront, admin panel, and a shared commerce core.

**Live:** [Storefront](https://feeror.com) · [Admin panel](https://admin.feeror.com)

### Demo accounts

One-click buttons on both sign-in pages. Password for all: `feeror-demo-2026`

| Role          | Email                | Where       |
| ------------- | -------------------- | ----------- |
| Owner (admin) | owner@feeror.demo    | Admin panel |
| Manager       | manager@feeror.demo  | Admin panel |
| Staff         | staff@feeror.demo    | Admin panel |
| Customer      | customer@feeror.demo | Storefront  |

Recreate them with `npm run seed:demo`. Remove them before a real launch: anyone can sign in with these.

Full plan: [`docs/Feeror-Project-Plan.pdf`](docs/Feeror-Project-Plan.pdf)

## Structure

| Path            | What                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------- |
| `apps/web`      | Customer storefront (Next.js), port 3000                                                    |
| `apps/admin`    | Admin panel (Next.js), port 3001                                                            |
| `packages/db`   | Drizzle ORM schema, migrations, and DB client (PostgreSQL / Neon)                           |
| `packages/auth` | Better Auth setup (email + password, staff roles)                                           |
| `packages/core` | Business rules: pricing, cart, checkout, stock, order status, BD locations                  |
| `packages/ui`   | Brand tokens (Tailwind v4 theme, pill buttons, fields, chips), ribbon-F logo, money helpers |
| `brand/`        | Logo source files (SVG); older logos are kept in `brand/old/`                               |
| `docs/`         | Project plan and decisions                                                                  |

## Logo

The logo has changed twice. Older versions are kept in `brand/old/` so they can be compared:

- **v1, forged F** (`brand/old/v1-forged/`): the original logo in ink `#121212` and oxide `#A4442A`.
- **v2, ribbon F** (`brand/old/v2-ribbon/`): introduced in December 2026, with the same colours and a "CLOTHING" subline.
- **v3, current** (`brand/`): introduced on 14 December 2026. It keeps the ribbon-F shape, drops "CLOTHING", and uses a stitched FEEROR wordmark. Its colours are espresso `#270F03`, champagne gold `#F8D098` and an amber wrap ribbon `#C99449`. These are also the site's theme colours.

|         | v1: forged F                                                                     | v2: ribbon F                                                                     | v3: espresso + gold (current)                                           |
| ------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Logo    | <img src="brand/old/v1-forged/logo.svg" alt="v1 Feeror logo" width="240">        | <img src="brand/old/v2-ribbon/logo.svg" alt="v2 Feeror logo" width="240">        | <img src="brand/logo.svg" alt="Current Feeror logo" width="260">        |
| On dark | <img src="brand/old/v1-forged/logo-light.svg" alt="v1 logo on dark" width="240"> | <img src="brand/old/v2-ribbon/logo-light.svg" alt="v2 logo on dark" width="240"> | <img src="brand/logo-light.svg" alt="Current logo on dark" width="260"> |
| Mark    | <img src="brand/old/v1-forged/logo-mark.svg" alt="v1 Feeror mark" width="96">    | <img src="brand/old/v2-ribbon/logo-mark.svg" alt="v2 Feeror mark" width="80">    | <img src="brand/logo-mark.svg" alt="Current Feeror mark" width="80">    |
| Favicon | <img src="brand/old/v1-forged/icon.svg" alt="v1 Feeror favicon" width="64">      | <img src="brand/old/v2-ribbon/icon.svg" alt="v2 Feeror favicon" width="64">      | <img src="brand/icon.svg" alt="Current Feeror favicon" width="64">      |

The site renders the logo from `packages/ui/src/logo.tsx`. The files in `brand/` are the same artwork for use outside the code.

## Getting started

```bash
npm install
cp .env.example .env     # add your Neon DATABASE_URL
npm run dev              # web → http://localhost:3000, admin → http://localhost:3001
```

Database:

```bash
npm run db:generate      # create a migration from schema changes
npm run db:migrate       # apply migrations
npm run db:studio        # browse data
npm run db:seed          # demo catalog (add -- --reset to wipe first)
npm run images:render    # redraw the placeholder product illustrations (no DB changes)
```

First admin: open `http://localhost:3001/setup` in development to create the owner account. In production `/setup` needs a `SETUP_TOKEN` env var.

Quality gates: `npm run typecheck`, `npm run lint`, `npm test`.

## Deployment

Two Vercel projects on the free tier, both built from `main`, sharing one Neon database:

| Project        | Root         | URL                                     | Env vars                                                                                             |
| -------------- | ------------ | --------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `feeror-store` | `apps/web`   | https://feeror.com (www redirects here) | `DATABASE_URL`, `BETTER_AUTH_SECRET`, `REVALIDATE_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_SITE_URL` |
| `feeror-admin` | `apps/admin` | https://admin.feeror.com                | `DATABASE_URL`, `BETTER_AUTH_SECRET`, `REVALIDATE_SECRET`, `BETTER_AUTH_URL`, `STOREFRONT_URL`       |

Domain `feeror.com` is registered at Spaceship (auto-renew off, expires 2027-12-03, renew by hand) and uses Spaceship nameservers: `A @` and `CNAME www` point to the storefront, `CNAME admin` to the admin. The exact values are on each Vercel project's Domains page. Production env: storefront `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` = `https://feeror.com`; admin `BETTER_AUTH_URL` = `https://admin.feeror.com`, `STOREFRONT_URL` = `https://feeror.com`.

`REVALIDATE_SECRET` must match in both: the admin calls the storefront's `/api/revalidate` after catalog changes.

## Conventions

- Money is stored as integer **poisha** (৳1 = 100). Use `formatPrice()` from `@feeror/ui/money` to display it.
- Business rules (pricing, stock, orders) live in shared packages, never inside a single app.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/).

## Roadmap

- [x] **Phase 0:** monorepo, brand system, app shells, database schema v1, CI
- [x] **Phase 1:** auth, admin catalog and orders, storefront browse, cart, and COD checkout
  - Storefront: home, shop with filters, category and product pages, size/colour picker, bag, COD checkout with all 64 districts and Dhaka/outside delivery fees, order confirmation, customer sign-up/sign-in and order history, sitemap and robots
  - Admin: role-based access (staff / manager / admin), dashboard stats, orders with status flow and printable invoice, products with size × colour variants and images, categories, inventory adjustments with a movement log, customers
  - Core: atomic stock reservation (never oversells), restock on cancel/return, server-side pricing, `FR-YYMMDD-NNNN` order numbers
  - Seed: 6 categories, 14 products, 160 variants
  - Deployed to Vercel (storefront + admin) on Neon Postgres
- [ ] **Phase 2:** SSLCommerz, bKash, Steadfast/Pathao, SMS, invoices, returns
- [ ] **Phase 3:** coupons, reviews, wishlist, CMS, search, Bangla, reports
- [ ] **Phase 4:** E2E tests, performance, SEO, analytics, launch
