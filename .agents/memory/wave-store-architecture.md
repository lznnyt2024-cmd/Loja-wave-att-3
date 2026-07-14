---
name: Wave Roleplay Store Architecture
description: Key decisions and gotchas for the Wave Roleplay FiveM store built on this workspace.
---

## Stack
- Frontend: `artifacts/wave-store` — React + Vite + Wouter + Clerk (frontend-only auth)
- Backend: `artifacts/api-server` — Express + pino + Drizzle ORM + PostgreSQL
- Shared: `lib/api-spec/openapi.yaml` → codegen → `lib/api-client-react` (React Query hooks) + `lib/api-zod` (validators)

## Auth
- Clerk is frontend-only — `ADMIN_EMAIL = "waveroleplay2026@gmail.com"` guard in `App.tsx`
- API server has `clerkMiddleware` wrapped in `if (process.env.CLERK_SECRET_KEY)` — works without Clerk secret key in dev
- Route `/admin` is guarded in the router; the Clerk proxy path is `/api/__clerk`

## DB Tables Added
- `promotions` — id, name, discountType (PERCENT/FIXED), discountValue, targetType (ALL/CATEGORIES/PRODUCTS), targetSlugs (text[]), active, startsAt, endsAt, createdAt
- `store_settings` — id, key (unique), value, updatedAt — used as key-value store (key `logoUrl`)

## API Routes Added
- `GET/POST /api/promotions` — list all / create promotion
- `GET /api/promotions/active` — active promos within date range (used by frontend)
- `PATCH/DELETE /api/promotions/:id`
- `GET /api/settings` — returns `{ logoUrl }` object
- `PATCH /api/settings` — updates `{ logoUrl }` setting

## Frontend Pages
- `home.tsx` — promo badge + crossed-out price only when real promo active; "Comprar" always blue
- `product.tsx` — two stacked buttons: "Comprar" → /checkout/:id, "Adicionar ao carrinho" → localStorage + toast
- `checkout.tsx` — form (name, email, Discord, cityId) + quantity + coupon field
- `order.tsx` — polls every 5s when PENDING; shows status card
- `admin.tsx` — 7 tabs: Dashboard, Produtos, Categorias, Pedidos, Cupons, Promoções (full CRUD + Switch toggle), Configurações (logo URL)

## Promo Logic (client-side)
- `useListActivePromotions` → `getPromoForProduct(product, promos)` checks ALL → then CATEGORIES (slug match) → then PRODUCTS (id match in targetSlugs)
- `calcPromoPrice(priceCents, promo)` applies PERCENT or FIXED discount

## Codegen Command
```
pnpm --filter @workspace/api-spec run codegen
```
Run whenever `lib/api-spec/openapi.yaml` changes. Also runs `tsc --build` for type-check.

## Missing Packages Fixed
- `artifacts/api-server`: needed `@clerk/express`, `@clerk/shared`, `http-proxy-middleware`
- `artifacts/wave-store`: needed `@clerk/react`, `@clerk/themes`

**Why:** These were in the GitHub backup's package.json but not in the Replit scaffold template.
