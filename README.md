# animations

A Next.js project with two sites: the SOLEVERSE shoe store (`/`) and KAGE, a Japanese mask showcase (`/kage`).

## SOLEVERSE

A shoe brand storefront built with Next.js 16, React Three Fiber and SQLite.

- **3D**: procedurally built sneaker in the home hero (scroll-driven) and on every product page (drag to rotate).
- **Backend**: Next.js route handlers in `src/app/api/*`, validated with zod.
- **Database**: SQLite via the built-in `node:sqlite` module, stored at `data/stridelab.db` (created and seeded on first run).

## KAGE

A cinematic, scroll-driven showcase of Japanese masks at `/kage`. It has its own header and footer; the store's are hidden on this route. Its palette is ink, violet, ivory and gold, with no red anywhere.

- **Hero**: a full-screen character with a huge KAGE headline layered behind her. Scrolling moves her through a camera orbit (front, side, back, other side, front), with parallax moon, mountains, mist and petals. At the back of the orbit she becomes a rim-lit shadow (影, *kage*). The timeline follows scroll in both directions and eases to rest over about 1.5 seconds.
- **Story passages**: three short passages appear opposite the character, each with a vector mask (Ko-omote, Hannya, Kitsune).
- **Signature 3D mask**: a three.js face shell built in code, with eye openings, thickness, a painted gofun-and-gold texture, and silk cords. One shared model stays on screen through Origins, Craftsmanship and The Collection: it rotates, scales and switches sides, then leaves before the final section.
- **Discover Your Mask**: pick a feeling to reveal its mask. The rows in The Collection also jump here with that mask chosen.
- **Fallbacks**: a stacked mobile layout, and a reduced-motion mode with no inertia, petals or blur.

The character images in `public/kage/` come from a reference render: its reds were shifted to violet and the background was cut out with `sharp`. All mask artwork is made in code; no AI-generated assets are used.

## Run it

```bash
npm install
npm run dev        # store: http://localhost:3000  ·  KAGE: http://localhost:3000/kage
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
- `src/app/kage/` KAGE page and its stylesheet
- `src/components/kage/` KAGE hero, 3D mask model and scene, vector masks, copy, motion helpers
- `public/kage/` KAGE character images

Brand name, product copy and prices are placeholders in `src/lib/seed.ts`.
