<div align="center">

# 🍔 Griddle

**Good food. Great mood.**

A modern restaurant menu website with a fast, easy-to-use admin panel —<br />
built with Next.js 16, Neon Postgres and Neon Object Storage.

![Griddle homepage](docs/screenshots/home-hero.webp)

</div>

---

## ✨ Features

### Public site
- **Bold, animated homepage** — staggered hero entrance, endless ticker, scroll reveals, count-up stats and a spinning "#1 seller" plate
- **Full menu catalog** — sticky category filters, live search and a one-tap **Deals** filter
- **Automatic pricing** — product and category discounts are applied live (the bigger one wins)
- **Responsive** from phone to ultra-wide, and respects *reduced motion* settings

### Admin panel
- **Secure sign-in** — scrypt-hashed passwords, signed JWT access token in an `httpOnly` cookie, login lockout after 5 failed attempts
- **Overview dashboard** — stats, recently added dishes, live deals and what's featured on the homepage
- **Products** — photo grid with search, filters and sorting; feature on the homepage with ★, run quick deals with one tap
- **Slide-in editor** — drag & drop, paste or browse to upload photos (auto-resized to WebP in the browser), live "customer pays" price
- **Categories** — icon picker, live preview and category-wide deals

## 📸 Screenshots

<table>
  <tr>
    <td colspan="2"><img src="docs/screenshots/home-menu.webp" alt="Menu categories on the homepage" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/home-why.webp" alt="Why Griddle section" /></td>
    <td width="50%"><img src="docs/screenshots/home-best-seller.webp" alt="Number one seller section" /></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/menu.webp" alt="Full menu page" /></td>
  </tr>
</table>

### Mobile

<p align="center">
  <img src="docs/screenshots/mobile-home.webp" alt="Homepage on mobile" width="280" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-menu.webp" alt="Menu page on mobile" width="280" />
</p>

### Admin

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/admin-overview.webp" alt="Admin overview" /></td>
    <td width="50%"><img src="docs/screenshots/admin-products.webp" alt="Admin products" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/admin-product-editor.webp" alt="Product editor with photo upload" /></td>
    <td width="50%"><img src="docs/screenshots/admin-categories.webp" alt="Admin categories" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="docs/screenshots/admin-login.webp" alt="Admin sign in" width="70%" /></td>
  </tr>
</table>

## 🧱 Tech stack

| Layer | Tech |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org) (App Router, Server Actions, Proxy) · React 19 · TypeScript |
| Styling | Tailwind CSS 4 · Bricolage Grotesque, Inter & JetBrains Mono |
| Database | [Neon](https://neon.com) serverless Postgres (`@neondatabase/serverless`) |
| File storage | Neon Object Storage (S3-compatible, `@aws-sdk/client-s3`) |
| Auth | JWT (`jose`, HS256) + scrypt password hashing |
| Hosting | Built for [Vercel](https://vercel.com) |

## 🚀 Getting started

**Requirements:** Node.js 22+ and a free [Neon](https://neon.com) project in a region that supports Object Storage (US East, Frankfurt or Singapore).

```bash
git clone https://github.com/zsimo99/Griddle.git
cd Griddle
npm install
cp .env.example .env.local   # then fill in the values
```

### Environment variables

| Variable | Description |
| --- | --- |
| `JWT_SECRET` | Secret for signing admin tokens (min 32 chars) — `openssl rand -hex 32` |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | First admin account, created automatically when none exists |
| `DATABASE_URL` | Neon connection string (Console → **Connect**) |
| `AWS_ENDPOINT_URL_S3`, `AWS_REGION` | Your Neon branch's storage endpoint and region |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | A Neon credential with `storage:read` + `storage:write` |
| `NEON_STORAGE_BUCKET` | Bucket name for product photos (keep it **private**) |

### Run it

```bash
npm run db:migrate   # create the tables (and import old local data, if any)
npm run dev          # http://localhost:3000 — admin at /admin
```

Tables are also created and the default menu seeded automatically on first start.

## 📜 Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Create the schema in Neon and copy any legacy SQLite data + uploads |
| `npm run screenshots` | Regenerate everything in `docs/` with headless Chrome (dev server must be running) |

## 🗂️ Project structure

```
src/
├─ app/
│  ├─ (site)/            # public pages: home, menu
│  ├─ admin/
│  │  ├─ login/          # sign-in page
│  │  └─ (panel)/        # overview, products, categories (auth required)
│  ├─ api/               # auth, products, categories, uploads
│  ├─ media/[file]/      # serves product photos from object storage
│  └─ actions/           # server actions (all admin-protected)
├─ components/           # site + admin/ UI components
├─ lib/                  # db, schema, store, auth, jwt, uploads, pricing
└─ proxy.ts              # redirects signed-out visitors away from /admin
scripts/                 # db migration + screenshot tooling
docs/                    # README screenshots and device cover shots
```

## ☁️ Deploying to Vercel

1. Import the repository in Vercel.
2. Add every variable from the table above under **Settings → Environment Variables**.
3. Deploy. Photos are served through `/media/…` with a one-year cache, so Vercel's CDN handles repeat views.

## 🔒 Security notes

- Every admin page, server action and write API checks the JWT and that the admin still exists.
- Uploads are validated by their real file bytes (JPG, PNG, WebP, GIF only — no SVG), capped at 5 MB, and stored under random names.
- Login attempts are rate-limited in Postgres, so the limit holds across serverless instances.
