# Jové Atelier — ...the art of giving

A premium gifting brand website and store workspace for **Jové Atelier**, a curated gift atelier in **Port Harcourt, Rivers State, Nigeria**. The storefront carries the modern, editorial feel of Footier — pill controls, floating-glass header, bold display type with italic serif accents, bento collections, product grids, review marquee, animated FAQs and a grain footer with an interactive giant wordmark — reinterpreted in Jové's earthen palette of deep burgundy, cream, kraft and antique gold. The admin workspace follows the same Footier admin patterns: sidebar shell, KPI cards, data tables, detail modals, no-code settings and a local SQLite database.

Built with **Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · SQLite (`node:sqlite`) · Nodemailer**.

---

## Quick start

Requirements: **Node.js 22.5+** (24 recommended — the built-in `node:sqlite` module powers the catalogue, orders, reviews, emails, settings and admin sessions) and npm.

```bash
cd jove-atelier
npm install
npm run dev          # http://localhost:3000
```

Production:

```bash
npm run build
npm start            # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the development server (Turbopack). |
| `npm run build` | Production build. |
| `npm start` | Serve the production build. |
| `npm run lint` | ESLint (clean). |
| `npm run typecheck` | TypeScript check (clean). |
| `npm run preview:shots` | Capture responsive preview screenshots with Playwright-core and the local Chrome install (server must be running). |
| `npm run test:smoke` | End-to-end smoke test: storefront, calculator, cart, product personalisation, wishlist, reviews, both Build a Box modes, checkout (with paid delivery), corporate/contact/newsletter, FAQs, **admin login/orders/emails/products/inquiries/reviews/customers/settings**, API validation and mobile navigation. |

Both preview scripts default to `http://localhost:3000`; set `PREVIEW_BASE=http://localhost:3046` (PowerShell: `$env:PREVIEW_BASE="http://localhost:3046"`) when using another port. They use Chrome at the `CHROME` path near the top of each script. The smoke test creates sample orders, reviews, inquiries, subscribers and emails; delete `data/` in production mode to reset the workspace.

---

## Storefront

| Route | What's there |
| --- | --- |
| `/` | Editorial storefront: wine-red hero, trust strip, bento "shop by moment" grid, most-gifted products, **Ask Jové gift calculator**, corporate gifting band, brand story, review marquee, FAQ accordion and grain footer. |
| `/shop` | Catalogue with category, edit, recipient, occasion and budget filters; search; sort; active chips; URL-synced state. Reads live products from the admin-managed catalogue. |
| `/gifts/[slug]` | Product gallery + lightbox, rating, "What's inside", handwritten note + optional name-on-card personalisation (+₦2,500), quantity, add to bag, wishlist, delivery/care notes, product reviews with live review modal, related gifts and JSON-LD. Draft or deleted gifts return 404. |
| `/build-a-box` | Two modes: **Build from the studio** (Petite / Signature / Grand, 12 add-on picks, ribbon, note, name on card → add to cart and checkout) and **Request a custom gift** (describe anything, quantity, occasion, budget, city → opens WhatsApp with a ready-to-send brief for a manual quote; nothing is charged online). |
| `/corporate` | Corporate gifting page with benefits, team favourites, four-step process, proposal form (saved + confirmation email) and corporate FAQs. |
| `/about` | Story, values, four-step process, "Proudly Port Harcourt" band, reviews and CTA. |
| `/reviews` | Reviews hub: summary, rating/gift filters, search, sort, seeded stories + published customer reviews, write-a-review modal. |
| `/faq` | Searchable help centre with 31 answers across 5 topics, sticky help panel and FAQPage JSON-LD. |
| `/contact` | Contact cards, WhatsApp/email/studio details, stylised Port Harcourt map and contact form. |
| `/cart`, `/checkout` | Bag, delivery region and fee, gift note, payment preference and order creation. |
| `/order/[reference]` | Confirmation page with reference, items, totals, delivery details, gift note, payment next step, timeline and WhatsApp handoff. |
| `/wishlist` | Saved gifts in the browser. |

### Header behaviour

- **Wordmark on the left, primary menus centred, actions on the right.** Mobile shows the wordmark left, then search, bag and menu button.
- **Gifts mega menu opens immediately on hover** (and toggles on click/keyboard). A short close delay keeps it open while moving into the menu; the page dims behind it and clicking outside closes it.
- **Smooth scroll behaviour with no layout jumps.** The header keeps one constant shape and height on scroll — only its background, blur, shadow and announcement bar transition smoothly, using hysteresis so it never flickers around the threshold.
- The announcement bar text and link are editable in **Admin → Settings**.

### Ask Jové — gift calculator (replaces Gift Studio)

The former Gift Studio illustration section has been removed. In its place, the homepage has a dark, grain-textured **"Ask Jové"** calculator modelled on Nestuge's "Ask Ella" interaction and tailored to gifting:

- Sentence: *"If I send **[3]** **[Signature boxes ▾]** at **₦52000** each, you'll spend…"*
- Tap the highlighted values or use the little up/down controls to change the number of boxes and the price per box.
- Choosing Petite / Signature / Grand automatically sets its complete-box from price (₦35,000 / ₦52,000 / ₦70,500).
- **NGN / USD toggle** recalculates in dollars at an indicative ₦1,550 = $1 (the final quote is always in Naira).
- A live result card shows the gift budget, per-box cost and an estimate note; **Start gifting now** leads to the builder.

### Build a Box

- **Studio mode:** premium tier cards (illustrated boxes, "Most loved" badge on Signature, selected cards switch to a burgundy gradient), add-on grid with live slot tracking, handwritten note templates, ribbon colour, optional name on card, live summary and add to bag.
- **Custom mode:** describe gifts outside the studio list (bespoke items, larger quantities, branded gifts). Submitting validates the brief and opens WhatsApp (`wa.me`) with name, occasion, quantity, budget, city and details pre-filled so the studio can reply with a quote.
- Complete studio boxes from **₦35,000** (Petite base ₦13,500 + 3 picks); Signature from ₦52,000; Grand from ₦70,500.

### Delivery — paid by the customer

Delivery is now added to every order and paid by the customer at checkout — there is no free-delivery threshold:

- **Port Harcourt Metro:** ₦3,500
- **Nationwide (outside Rivers):** ₦7,500
- **International:** quoted separately after the request

These fees are shown in the bag, calculator notes, checkout summary and order confirmation, and are stored on each order (`subtotal + deliveryFee = total`).

---

## Admin workspace

**Sign in:** `/admin` (redirects to `/admin/login`)

**Demo credentials** (seeded on first admin sign-in when env vars are not set): `admin@joveatelier.com` / `JoveAdmin#2026`. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` and `NEXT_PUBLIC_DEMO_MODE=false` before launch, then change the password in **Settings → Security**.

| Page | What you can do |
| --- | --- |
| `/admin` | Overview: greeting, monthly goal progress banner, KPIs (gift requests, requested value, paid revenue, new inquiries), 14-day requested-value bar chart, recent orders, "Needs your eye" queue, most-requested gifts, latest inquiries. |
| `/admin/orders` | Gift request table with status tabs/search, KPIs, order modal showing items, totals, customer/delivery/note, status + payment status dropdowns, optional customer email note, internal studio notes, "email customer" switch and full status history. Updating status queues/sends a branded customer email. CSV export. Opens directly from `/admin/orders?order=JVA-…`. |
| `/admin/products` | Live SQLite catalogue with stats, tabs (All/Active/Drafts), category filter, sort, search, inline publish/unpublish, full editor modal (basics, price/compare-at/stock/low-stock threshold/prep time/box size, image library or path, short + full description, contents, care note, featured, collections, occasions, recipients, draft/active). New gifts get a unique slug automatically. Deleting asks for confirmation. Changes appear on the storefront immediately. |
| `/admin/customers` | Senders and subscribers merged by email with city, segment (VIP / Loyal / New / Subscriber), order count, requested value, paid value, last order and Atelier List status. |
| `/admin/inquiries` | Corporate briefs and contact messages with tabs/search, detail modal, email reply link, WhatsApp link and handled/reopen toggle. |
| `/admin/reviews` | Customer reviews + seeded stories with tabs, rating filter and search. Customer reviews can be hidden/unhidden or deleted; hidden reviews leave the storefront while staying in the database. Seeded stories are read-only. |
| `/admin/emails` | Outbox, branded email templates, test sending with live HTML preview, resend, SMTP status and the newsletter subscriber list. |
| `/admin/settings` | Announcement bar (text, link, live preview), order alert email, monthly goal, low-stock threshold, automatic email toggle, email delivery status and admin password change. |

Admin security: first-party scrypt password hashing, hashed session tokens in an HTTP-only `jove_admin_session` cookie (7 days), origin checks on mutating APIs, a sign-in rate limit, and redirect protection on every admin page. Admin APIs return `401` without a valid session.

### Seed admin env variables

```bash
ADMIN_EMAIL=admin@joveatelier.com
ADMIN_PASSWORD=change-this-password
ADMIN_NAME=Jové Studio
NEXT_PUBLIC_DEMO_MODE=false
```

---

## Emails

Branded, table-based HTML emails live in `src/lib/email-templates.ts`; delivery and the outbox live in `src/lib/email.ts`.

**Templates**

1. **Order confirmation** (customer) — reference, items, totals, delivery, handwritten note, payment next step and WhatsApp CTA.
2. **New order alert** (studio) — full request summary with an "Open in admin" link.
3. **Order status update** (customer) — confirmed / wrapping / dispatched / delivered / cancelled, with an optional studio note.
4. **Contact acknowledgement** (customer) and **New message alert** (studio).
5. **Corporate brief acknowledgement** (customer) and **New corporate brief alert** (studio).
6. **Atelier List welcome** (subscriber).
7. **Test email** — available from Admin → Emails with any template.

**Automatic triggers:** placing an order, submitting a corporate/contact inquiry, new newsletter signup, and changing an order's status in admin. The alert recipient is the **Order alert email** in Admin → Settings; all automatic notifications can be switched off there.

**Delivery modes**

- **SMTP configured** (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` — optional `SMTP_SECURE`, `EMAIL_REPLY_TO`, `ORDER_ALERT_EMAIL`): emails are delivered with Nodemailer and marked **Delivered** in the outbox.
- **SMTP not configured** (default): every email is still rendered in full, saved to the `emails` table and shown as **In outbox**; Admin → Emails opens a full HTML preview and lets you resend later. Nothing is silently lost.

Copy `.env.example` to `.env.local` and fill in your provider's SMTP details (Resend, SendGrid, Mailgun, cPanel, etc.) before launch.

---

## Data & persistence

SQLite is created lazily in `src/lib/db.ts`:

- Development: OS temp folder (`jove-atelier-dev/jove.db`) so the file watcher never touches WAL files.
- Production: `./data/jove.db` (override with `JOVE_DATABASE_PATH`).

Tables: `products` (seeded once from `src/lib/products.ts`, then admin-managed), `orders` (payload JSON + indexed status), `reviews` (with `status` published/hidden), `inquiries` (with handled status), `subscribers`, `emails` (full HTML/text + delivery status), `settings`, `admin_users`, `admin_sessions`.

> On serverless hosts such as Vercel the local filesystem is ephemeral — point `JOVE_DATABASE_PATH` at a persistent volume or swap `src/lib/db.ts` for a hosted Postgres/Turso database. SMTP email works from any host.

---

## Brand content & launch checklist

1. **WhatsApp number** — `whatsapp` in `src/lib/brand.ts` is `2348000000000` (placeholder). Replace it with the live number (international format, no `+`/spaces). Every WhatsApp CTA — including new gift requests and custom-quote briefs — uses it.
2. **Email / domain** — `hello@joveatelier.com` and `https://joveatelier.com` are defaults; update `SITE.url` / `NEXT_PUBLIC_SITE_URL` and configure SMTP.
3. **Studio address** — the site intentionally says "Port Harcourt, Rivers State" and "visits by appointment" because no street address was supplied. Add the real address in `src/lib/brand.ts`, `/contact` and the footer if wanted.
4. **Reviews** — the 12 seed stories and 4.9 / 320+ headline figures are illustrative demo content (fictional names/quotes). Replace `SEED_REVIEWS`, `REVIEW_SUMMARY` and `REVIEW_DISTRIBUTION` in `src/lib/reviews.ts` with real, permissioned reviews before launch.
5. **Imagery** — demo photography comes from free stock libraries (Stockcake and Pexels); replace with original Jové Atelier photography using the same 4:5 crops/file names in `public/images/`.
6. **Payments** — checkout creates a gift request with a reference; no payment is captured online. Integrate Paystack/Flutterwave or bank-transfer confirmation when the merchant account is ready. Delivery is already charged and included in the order total.
7. **Admin credentials & demo hint** — set real `ADMIN_EMAIL` / `ADMIN_PASSWORD`, set `NEXT_PUBLIC_DEMO_MODE=false`, and change the password from Settings after first login.
8. **Policies** — add Privacy Policy, Terms of Service and a cookie notice if required; the FAQ covers delivery, returns and payment in plain language.

---

## Project structure

```
jove-atelier/
├─ public/images/             # Optimised WebP photography + avatars; icon.svg; og-image.jpg
├─ scripts/
│  ├─ shots.mjs               # Responsive preview capture (desktop + mobile)
│  └─ smoke.mjs               # End-to-end smoke test (storefront + admin)
├─ src/
│  ├─ app/
│  │  ├─ (store)/             # Storefront pages + dynamic layout (header, footer, cart, provider)
│  │  ├─ admin/
│  │  │  ├─ login/            # Standalone admin sign-in
│  │  │  └─ (panel)/          # Protected admin shell: overview, orders, products, customers,
│  │  │                       # inquiries, reviews, emails, settings
│  │  ├─ api/
│  │  │  ├─ admin/            # login, logout, products, orders, inquiries, reviews, settings,
│  │  │  │                    # password, emails (test/resend), export
│  │  │  └─ reviews, newsletter, inquiries, orders   # public endpoints (trigger emails)
│  │  ├─ globals.css          # Tailwind 4 tokens, buttons, fields, admin canvas, grain, footer
│  │  ├─ layout.tsx, sitemap.ts, robots.ts, not-found.tsx
│  ├─ components/
│  │  ├─ Logo.tsx, SmartImage.tsx
│  │  ├─ providers/StoreProvider.tsx
│  │  ├─ store/               # StoreHeader, StoreFooter, CartDrawer, ProductCard, ProductDetail,
│  │  │                       # GiftCalculator, ShopCatalog, BuildABox, ReviewsMarquee,
│  │  │                       # ReviewsExplorer, WriteReviewModal, FaqAccordion, FaqExplorer,
│  │  │                       # CartView, CheckoutForm, CorporateForm, ContactForm, WishlistView
│  │  ├─ admin/               # AdminShell, ui.tsx, AdminLoginForm, OrdersManager,
│  │  │                       # ProductsManager, CustomersManager, InquiriesManager,
│  │  │                       # ReviewsManager, EmailsManager, SettingsForm, AdminBarChart
│  │  └─ ui/SelectMenu.tsx    # Portal-based accessible select menu (used across storefront + admin)
│  └─ lib/
│     ├─ brand.ts, products.ts, content.ts, faqs.ts, reviews.ts, format.ts, types.ts
│     ├─ db.ts                # SQLite schema, migrations, orders/inquiries/reviews/emails helpers
│     ├─ catalog.ts, product-input.ts   # DB catalogue CRUD + validation
│     ├─ auth.ts, password.ts, settings.ts
│     ├─ email.ts, email-templates.ts   # Branded templates + SMTP/outbox delivery
│     ├─ review-service.ts, http.ts
└─ .env.example
```

---

## Design system

- **Palette** — Jové Burgundy `#6f1f2b`, deep burgundy `#51151f`, cream `#f4ede3`, paper `#fbf8f3`, sand `#eadccb`, kraft `#c8a57d`, antique gold `#c2934d`, sun gold `#e8ca8c`, olive `#6e7258`, espresso `#241714`, ink `#241715`.
- **Type** — Manrope for UI/headings; Cormorant Garamond for the wordmark, italic accents, calculator result and editorial lines.
- **Form fields** — borderless, filled cream surfaces (`#f5eee4`) with no focus outline or ring; focus changes the fill colour only. Dropdowns (`SelectMenu`) follow the same borderless style.
- **Motion** — gentle fades, hover lifts, marquee, floating cards, slow seal rotation, mobile wordmark wave; all disabled under `prefers-reduced-motion`.

## Demo assets

- **Photography:** illustrative free stock imagery from **Stockcake** (`stockcake.com`, AI-generated stock) and **Pexels** (`pexels.com`), used for prototype purposes. Replace with original brand photography before commercial launch.
- **Portraits:** reviewer avatars are illustrative stock/AI portraits, not the real identities of the named (fictional) reviewers.
- **Fonts:** Manrope and Cormorant Garamond via Google Fonts through `next/font`.
