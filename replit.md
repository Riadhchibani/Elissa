# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

Currently hosts **Elissa**, a Tunisian pâtisserie e-commerce site (named after Carthage's
founder Queen Dido) selling reimagined Tunisian pastries with a 3D animated showcase,
catalogue with creative iconography, and checkout/delivery page with map + promo codes.
UI is fully in French. Currency is Tunisian Dinar (TND).

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend (elissa)**: React 19 + Vite, TanStack Query, Wouter routing,
  Tailwind + shadcn/ui, react-hook-form + Zod, react-three/fiber + drei (3D),
  react-leaflet (map)

## Artifacts

- `artifacts/api-server` — Express 5 API serving `/api/*` endpoints (products,
  locations, promo codes, orders) backed by PostgreSQL.
- `artifacts/elissa` — Customer-facing storefront at `/` (Accueil, Catalogue,
  Livraison). Uses `@workspace/api-client-react` generated hooks. Static
  product imagery served from `artifacts/elissa/public/elissa-images/`.
- `artifacts/mockup-sandbox` — Internal Canvas component preview server
  (kept stopped by default).

## Database Schema

Defined in `lib/db/src/schema/`:

- `products` — name, slug, description, category, price (DT), imageUrl,
  modelEmoji, ingredients, prep time, servings, spice level, vegan/glutenFree
  flags, accentColor.
- `locations` — boutique/delivery points (Tunis, Sidi Bou Saïd, Carthage,
  La Marsa, Hammamet) with lat/lng for the Leaflet map.
- `promoCodes` — `BIENVENUE5` (5 DT off ≥30 DT), `ELISSA10` (10% off ≥50 DT),
  `CARTHAGE20` (20% off ≥100 DT).
- `orders` + `orderItems` — checkout records.

## Seeding

`pnpm --filter @workspace/scripts run seed-elissa` repopulates products,
locations and promo codes (deletes & re-inserts).

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/scripts run seed-elissa` — seed Elissa demo data

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Notes

- The user originally asked for Angular + Spring Boot + MySQL; the platform
  scaffolds React + Express + PostgreSQL, and the user accepted that stack.
- The 3D hero scene on the home page is wrapped in a `WebGLBoundary`
  component that detects WebGL availability and falls back to a soft
  gradient when WebGL is unavailable (e.g. headless screenshot browsers).
