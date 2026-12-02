# ADR 0001: Custom Next.js full-stack instead of Medusa

- **Status:** Accepted
- **Date:** 2026-11-24

## Context

Feeror needs a storefront, an admin panel, and commerce logic for Bangladesh (COD, bKash, SSLCommerz, local couriers). It has to launch on free-tier hosting.

Medusa v2 was considered first. It is a strong headless commerce engine and ships with an admin. However, it runs as an always-on Node server and expects Redis. On free tiers (Render, Koyeb, Railway trial), such servers sleep when idle. The first visitor after a sleep then waits 30–60 seconds, which is unacceptable for a store.

## Decision

Build a custom TypeScript monorepo:

- `apps/web` and `apps/admin`: Next.js 16 on Vercel (serverless, no cold-start sleep)
- `packages/db`: Drizzle ORM over Neon serverless PostgreSQL
- Shared domain packages for pricing, stock, and orders

## Consequences

- ৳0 per month hosting at launch; fast, edge-cached storefront.
- Full control over Bangladesh-specific checkout, payment, and courier flows.
- We build the commerce primitives ourselves (cart, stock reservation, order state machine), so they need solid unit tests.
- The admin UI is built from scratch with shared components, which takes more effort than Medusa Admin but gives a branded, tailored panel.
