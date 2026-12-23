# animations

A Next.js project with two sites: the StrideLab shoe store (`/`) and KAGE, a Japanese mask showcase (`/kage`).

## StrideLab

A shoe brand storefront built with Next.js 16, React Three Fiber and SQLite.

- **3D**: procedurally built sneaker in the home hero (scroll-driven) and on every product page (drag to rotate).
- **Backend**: Next.js route handlers in `src/app/api/*`, validated with zod.
- **Database**: SQLite via the built-in `node:sqlite` module, stored at `data/stridelab.db` (created and seeded on first run).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

Production:

```bash
npm run build
npm run start
```

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/products` | All products. Add `?featured=1` for featured only. |
| GET | `/api/products/[slug]` | One product, 404 if unknown. |
| POST | `/api/orders` | Place an order. Body: `{ customerName, email, address, items: [{ slug, size, quantity }] }`. Prices are recalculated on the server. |
| POST | `/api/subscribe` | Newsletter signup. Body: `{ email }`. |

## Layout

- `src/lib/` database, queries, order logic, validation
- `src/components/three/` 3D scene, shoe model, local lighting
- `src/components/cart/` persisted bag and checkout
- `src/app/` pages and API routes

Brand name, product copy and prices are placeholders in `src/lib/seed.ts`.
