# Ferror

*Forged for every day.* A fashion e-commerce platform for Bangladesh: customer storefront, admin panel, and a shared commerce core.

Full plan: [`docs/Ferror-Project-Plan.pdf`](docs/Ferror-Project-Plan.pdf)

## Structure

| Path | What |
|---|---|
| `apps/web` | Customer storefront (Next.js), port 3000 |
| `apps/admin` | Admin panel (Next.js), port 3001 |
| `packages/db` | Drizzle ORM schema, migrations, and DB client (PostgreSQL / Neon) |
| `packages/ui` | Brand tokens (Tailwind v4 theme), logo, money helpers |
| `brand/` | Logo source files (SVG) |
| `docs/` | Project plan and decisions |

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
```

## Conventions

- Money is stored as integer **poisha** (৳1 = 100). Use `formatPrice()` from `@ferror/ui/money` to display it.
- Business rules (pricing, stock, orders) live in shared packages, never inside a single app.
- Commits follow [Conventional Commits](https://www.conventionalcommits.org/).

## Roadmap

- [x] **Phase 0:** monorepo, brand system, app shells, database schema v1, CI
- [ ] **Phase 1:** auth, admin catalog and orders, storefront browse, cart, and COD checkout
- [ ] **Phase 2:** SSLCommerz, bKash, Steadfast/Pathao, SMS, invoices, returns
- [ ] **Phase 3:** coupons, reviews, wishlist, CMS, search, Bangla, reports
- [ ] **Phase 4:** E2E tests, performance, SEO, analytics, launch
