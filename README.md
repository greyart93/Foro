# Aurelia Motorworks

A single-vendor (B2C) storefront for cars, motorcycles and parts. One admin publishes the stock; any customer can look around, explore each machine in an interactive viewer, sign in with Google and reserve it or book a viewing.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) + React 19 |
| Styling | Tailwind CSS v4, shadcn-style components on Radix UI |
| Animation | `motion` (Framer Motion) + Lenis smooth scroll |
| Font | Google Sans Flex (self-hosted via Fontsource) |
| Database | Neon Postgres + Prisma 6 |
| Auth | Better Auth + Google OAuth |
| Validation | Zod |

## What is inside

**Storefront**
- Preloader with a 0–100 counter and curtain exit (plays once per browser session).
- Fixed navbar that turns into a glass pill on scroll, plus a full-screen menu: curtain sweep, links that rise in sequence, hover preview image and the page shell tucking back behind it.
- Landing page: parallax hero, marquee, featured collection, category cards, interactive viewer spotlight, three-step process and a closing call to action.
- `/inventory`: filter by type, category, price range, search text and sort order. Filters live in the URL, so results can be shared and bookmarked.
- `/inventory/[slug]`: the animated product page.
  - **Interactive viewer**: drag to tilt the photo, move the pointer for a specular light sweep, zoom in and drag to pan, tap gold hotspots (or the chips under the viewer) to read details.
  - **360° mode**: if a listing has two or more `spinFrames`, the viewer switches to drag-to-rotate, with auto-spin, arrow keys and frame counter.
  - Specs, highlights, features, delivery cards, related listings and the Buy / Book a viewing dialog.
- `/login`: Google sign-in. Shows exactly which env values are missing if auth is not configured yet.
- `/account`: profile, role badge and the signed-in customer's orders and viewing requests.

**Admin studio** (`/admin`, Google sign-in + admin email required)
- Overview: live listings, open orders, booked revenue, 7-day order bar chart, latest requests and recently edited listings.
- Inventory: table/cards with inline status changes (Draft, Published, Reserved, Sold), edit and delete.
- Listing form: basics, price and stock, story, specifications, images, optional 360° frames, interactive hotspots and a featured toggle.
- Orders: every reservation and viewing request with customer contact details and a status pipeline (Pending → Confirmed → Shipped → Delivered / Cancelled).
- Image uploads go to `public/uploads` through `POST /api/upload` (admin only, 8 MB limit). Pasting any image URL also works.

## Getting started

```bash
npm install
cp .env.example .env      # then fill in the values below
npm run db:push           # create tables in Neon
npm run db:seed           # add the 8 demo listings
npm run dev
```

Open http://localhost:3000.

> **Demo fallback:** the storefront pages read from `lib/seed-data.ts` when `DATABASE_URL` is a placeholder or unreachable. So `npm run dev` shows the full catalogue before the database is connected. Orders, sign-in and the admin studio need a real database.

### 1. Neon Postgres

1. Create a project at https://neon.tech.
2. Copy the **pooled** connection string into `DATABASE_URL` in `.env`.
3. Run `npm run db:push` (or `npm run db:migrate` if you add migrations) and `npm run db:seed`.

### 2. Better Auth

Generate a secret and set `BETTER_AUTH_SECRET` (32+ characters):

```bash
openssl rand -base64 32
```

Set `BETTER_AUTH_URL` to the public URL of the app (`http://localhost:3000` in development).

### 3. Google OAuth

1. Google Cloud Console → **APIs & Services** → **Credentials** → **Create credentials** → **OAuth client ID** → **Web application**.
2. Authorised JavaScript origin: `http://localhost:3000` (add your production URL too).
3. Authorised redirect URI: `http://localhost:3000/api/auth/callback/google`.
4. Put the client ID and secret into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

### 4. Admin access

Set `ADMIN_EMAILS` to the Google email(s) of the shop owner, comma separated. The first time that email signs in, Better Auth stores `role = "admin"` on the user. Other accounts can buy and book viewings, but are sent back from `/admin`.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm run db:push` | Sync Prisma schema to the database |
| `npm run db:seed` | Upsert the demo listings |
| `npm run db:migrate` | Apply committed migrations |

## How the interactive product page works

- **Hotspots** are stored per listing as `{ x, y, label, detail }` where `x` and `y` are percentages from the top-left of the photo. The first demo listing (`Vanta GT`) ships with four; edit or add them in the admin listing form.
- **360° frames**: add 8–36 images in rotation order under *Media → 360° turntable frames*. With two or more frames the viewer becomes drag-to-spin.
- **Zoom and pan**: `+` / `-` buttons or keyboard `+` / `-`; drag when zoomed in. `Esc` clears hotspots. Arrow keys step frames in 360° mode.

## Orders and payments

The storefront does not take card payments. *Reserve* creates an order (`PENDING`) and, when the last unit is reserved, marks the listing `RESERVED`. *Book a viewing* creates a zero-value request. The admin confirms stock, arranges payment and delivery by email, and moves the order through the status pipeline. A payment provider (for example Stripe) can be added later inside `app/actions/orders.ts` without changing the UI flow.

## Project layout

```
app/
  (store)/            Storefront: layout with navbar + footer, home, inventory, product, login, account
  admin/              Admin studio (guarded layout, overview, inventory, orders)
  actions/            Server actions: orders.ts (create order), admin.ts (listing + order mutations)
  api/auth/[...all]/  Better Auth handler
  api/upload/         Admin-only image upload
components/
  site/               Navbar, footer, preloader, hero, product card, product viewer, buy dialog, smooth scroll
  admin/              Admin shell, listing form, listing table, orders table
  ui/                 Button, input, badge, dialog, select (shadcn-style)
lib/                  auth, session, prisma, catalog, seed data, validations, helpers
prisma/               schema.prisma + seed.ts
public/products/      Demo vehicle photos and part illustrations
```

## Production notes

- Run `npm run build` before deploying. Works on Vercel + Neon; set every variable from `.env.example` in the hosting dashboard and add the production callback URL to Google OAuth.
- Local uploads in `public/uploads` are fine for a VPS or a single long-running server. On serverless hosts the filesystem is read-only or temporary, so use image URLs or swap the upload route for object storage (S3, Vercel Blob, UploadThing, etc.).
- To grow from one vendor to many later: add a `Vendor` model and a `vendorId` relation on `Listing`, scope admin queries by vendor and add a vendor picker to the storefront. The catalogue layer in `lib/catalog.ts` is the single place to change reads.
