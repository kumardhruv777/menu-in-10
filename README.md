# Menu in 10

**A clean menu link and QR code for a street food stall, in 10 minutes.**

Built at **HackDay TIU** (MLH, Techno India University, Kolkata) on **20 December 2026**.

- **Live app:** https://menu-in-10.kumardhruv.workers.dev
- **Demo customer menu:** https://menu-in-10.kumardhruv.workers.dev/m/demo
- **Demo owner view:** https://menu-in-10.kumardhruv.workers.dev/admin/demo — PIN **1234**
- **Repo:** https://github.com/kumardhruv777/menu-in-10

![Landing page](docs/landing.png)

| Demo menu on a phone | Owner editor |
| --- | --- |
| ![Customer menu](docs/menu-demo-mobile.png) | ![Owner editor](docs/admin-editor.png) |

## The user and the problem

**User:** the small food stalls outside the Techno India University gate (chola kulcha, vada, idli, tea and snacks). The demo stall is *Raju Chola Kulcha & Idli Stall* with a realistic sample menu based on gate-stall items and prices.

**Problem:** these stalls have no printed menu and no online menu. Customers keep asking "what do you have and how much?". The owner is busy cooking and serving. They have no time and no computer skills to build a website or keep a PDF menu up to date. When an item runs out, there is no way for a customer to know.

**What changes:** the owner gets **one public link and a QR code** in minutes. They type, paste or photograph their price list. Workers AI turns it into a neat bilingual menu. When an item is finished, one tap marks it **Sold out** on the live page.

## What it does

- **Create a menu in two minutes** — stall name, Bengali name (optional), a location/hours line, and a 4-digit PIN. Paste a rough price list and AI cleans it straight away.
- **Customer menu** (`/m/<stall>`) — fast, mobile-first page. Items grouped by category, English and Bengali names, prices in ₹, sold-out items greyed out with a "Sold out today" badge. No app, no login.
- **Owner editor** (`/admin/<stall>`) — locked by the 4-digit PIN. Shows the public link and a QR code to print or download.
- **Quick add with AI — text** — paste a rough list like `chola kulcha 40, vada 20, idli 25`. Workers AI returns clean items with spelling fixed, prices, Bengali names and categories.
- **Quick add with AI — photo** — upload or snap a photo of the price board. A vision model reads the items and prices, then a text model corrects the Bengali spelling, gives natural English dish names ("লুচি ও আলুর ডম" → "Luchi and Alur Dom", "আলু পরোটা" → "Aloo Paratha") and groups the items.
- **Built-in street-food reference list** — about 55 popular Kolkata items (Chola Kulcha, Ghugni, Papri Chaat, Dahi Vada, Idli, Vada, Dosa, Luchi, Alur Dom, Luchi and Alur Dom, Aloo Paratha, Aloo Chop, Singara, Egg Roll, Chowmein, Momo, Chai, Lassi and more) give the exact English name, Bengali spelling and group. The AI gets this list in its prompt, and the code also corrects the AI reply after it comes back. So "আলুর ডম" is always fixed to "আলুর দম", Aloo Paratha always goes to Snacks, and Dahi Vada always goes to Chola & Chaat. A dish shown in both English and Bengali on one board is added only once.
- **Clean mobile-first UI** — warm street-food colours, a large stall header, category chips that jump to each group, item counts, price pills, clear sold-out styling, and a separate owner view with two AI import panels (paste a list or upload a photo).
- **Edit, add, delete** — change a price or name, add an item by hand, remove an item. The customer menu updates live (every 2 seconds, or at once in another tab on the same phone) without a reload.
- **Sold out in one tap** — "Mark sold out" / "Mark available". The item stays visible, greyed out, so customers know it exists. Other phones see the change within about 2 seconds.
- **QR code** — generated as a real SVG on the server, ready to print. The link never changes, so the printed QR stays valid.
- **Fallback** — if Workers AI is busy on a text list, a simple line parser still adds the items. A photo error shows a clear message asking for a closer photo or typed list.

## How it works

```
Browser (phone / laptop)
   │  static pages + JS from Cloudflare Workers Static Assets
   ▼
Cloudflare Worker  (src/index.js)
   ├─ /                landing + create form
   ├─ /m/<slug>        customer menu (server-rendered HTML)
   ├─ /admin/<slug>    owner editor (PIN gate in the browser)
   ├─ /qr/<slug>.svg   QR code (qrcode-generator, server-side SVG)
   ├─ /api/menus/...   JSON API
   │      │
   │      ├── Workers AI (env.AI)
   │      │     ├─ text:   llama-3.3-70b-instruct-fp8-fast   (clean list + correct Bengali + English names + groups)
   │      │     └─ vision: llama-3.2-11b-vision-instruct     (read photo of price board)
   │      │                llama-4-scout-17b-16e-instruct    (fallback vision model)
   │      └── Street-food reference list in src/ai.js
   │             (prompt hint + code check for names, Bengali spelling and groups)
   │      │
   │      └── Durable Object, one per stall (MenuRoom)
   │             storage key: menu → { name, nameBn, tagline, salt, pinHash, items[], updatedAt }
   │
   └─ /menu.js         customer page polls the public menu API every 2 seconds
                        and re-renders when updatedAt changes (instant in another tab)
```

- **One Worker, no framework.** Plain ES modules for the server, vanilla HTML/CSS/JS for the pages. Static files live in `public/` and are served by Workers Static Assets.
- **Data:** one JSON document per stall in a SQLite-backed Durable Object. Durable Object storage is strongly consistent, so after the owner marks an item sold out, the next read by any phone sees it at once. Demo stall (`/m/demo`) is seeded on first use with 17 realistic items; the live demo also holds the four items imported from the Bengali photo test (Dahi Vada, Papri Chaat, Luchi and Alur Dom, Aloo Paratha) in their corrected groups.
- **Live customer menu:** the page is server-rendered and works without JavaScript. With JavaScript on, it checks `/api/menus/<slug>` every 2 seconds and updates the list in place when `updatedAt` changes. Same-browser tabs also get an instant message through `BroadcastChannel`.
- **Owner login:** 4-digit PIN. The PIN is never stored. Each menu stores a random salt and the SHA-256 hash of `salt:PIN`. Every editor API call must send the PIN in an `x-admin-pin` header; the Worker checks it before any read of the editor data or any write. The browser holds the PIN in `sessionStorage` only, so closing the tab locks the editor.
- **QR:** computed inside the Worker with `qrcode-generator` and returned as an SVG that encodes the public menu URL.
- **People can read the page without JavaScript** — the customer menu is plain HTML from the Worker.

## Tech stack, libraries, APIs and AI tools

As required by the HackDay TIU rules, here is everything used:

**AI coding tool**
- **Freebuff** (AI coding agent "Buffy") — planning, code, terminal checks, tests and deploy commands.

**Cloudflare platform (free plan)**
- **Cloudflare Workers** — app server and API.
- **Workers Static Assets** — CSS and JS files.
- **Cloudflare Durable Objects** — strongly consistent menu storage (one object per stall, SQLite-backed).
- **Workers AI** — all AI features, called through the `AI` binding in the Worker.
- **workers.dev** — public hosting.

**Models (Workers AI)**
- `@cf/meta/llama-3.3-70b-instruct-fp8-fast` — turns rough text lists into structured items; corrects Bengali spelling, improves English dish names and gives the correct group to photo-read items, using the built-in street-food reference list.
- `@cf/meta/llama-3.2-11b-vision-instruct` — reads photos of price lists/menu boards.
- `@cf/meta/llama-4-scout-17b-16e-instruct` — fallback vision model if the first one fails.

**Libraries**
- [`qrcode-generator`](https://www.npmjs.com/package/qrcode-generator) — QR code SVG generation.
- [`wrangler`](https://developers.cloudflare.com/workers/wrangler/) — build/deploy CLI (dev tool only).
- No frontend framework. No CSS framework. Plain HTML, CSS and JavaScript.

**Other tools**
- GitHub — public repo and commit history.
- GitHub REST API — repo creation.
- Node.js / npm — local tooling.
- Python (Pillow) — generated a test price-board image for the vision test (not part of the app).

**APIs**
- Internal JSON API under `/api/menus` (create menu, admin read, AI parse, add/update/delete item).
- No third-party APIs, no tracking, no analytics, no external fonts or CDNs. Every request goes to the Worker.

## Security and privacy

- Stored in Durable Object storage: stall name, names, prices, item groups, salt and PIN hash. No customer data is collected, no cookies, no accounts.
- PIN is short (4 digits) by design for the owner's convenience; it stops casual edits from the customer page. It is hashed with SHA-256 + random salt, never stored in plain text.
- All user-supplied text is HTML-escaped before it is rendered.
- Input limits: name 50 chars, Bengali name 60, tagline 80, item name 60, category 24, price 0–100000; rough list 4000 chars; image max ~4.5 MB base64 and only JPG/PNG/WebP/GIF data URLs; max 40 items from AI.
- Tokens (Cloudflare API token, GitHub token) are kept in the build environment's secret store and never committed.

## Run it yourself

```bash
npm install
npx wrangler dev        # local dev
npx wrangler deploy     # deploy (needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID)
```

`wrangler.jsonc` defines the `AI` binding, the `MENU_DO` Durable Object binding with its first migration, and the `public/` assets directory. Each Cloudflare account gets its own Durable Object namespace on first deploy; no external database is needed.

## How it maps to the judging criteria

- **Works (30%)** — A judge opens `/m/demo` on a phone and reads the menu with no help. The owner flow was tested end to end in a real browser: create a stall from the landing page, auto-open the editor, mark an item sold out, add items with AI, and check the customer page shows both changes within about 2 seconds with no reload. Wrong PIN is blocked. Live AI tests on a fresh menu returned "Luchi and Alur Dom | লুচি ও আলুর দম | Snacks", "Aloo Paratha | আলু পরোটা | Snacks" and "Dahi Vada | দই বড়া | Chola & Chaat" from both a typed list and a Bengali board photo. The landing page shows the demo PIN so a judge can try the owner side too.
- **Useful (30%)** — Named real user: food stalls outside the TIU gate. Real pain: repeated price questions and no time to build a site. Clear change: one link + QR, AI-built menu, one-tap sold-out. English + Bengali names for the actual customers.
- **Technical (25%)** — Single Worker with a PIN-protected JSON API, strongly consistent Durable Object storage, live-refreshing customer pages, server-rendered HTML, SVG QR generation, and Workers AI for both text structuring and photo reading with a two-step vision → text correction pipeline and fallbacks.
- **Originality (15%)** — A tool shaped for Indian street stalls, not restaurants: photo-to-menu from a hand-written price board, bilingual by default, QR on the cart, sold-out toggle instead of complex inventory.

## Known limits and next steps

- A 4-digit PIN is easy to guess if someone really tries. Next step: longer PIN or magic-link login for owners, plus rate limiting.
- Photo reading works best on clear, printed or neatly handwritten lists; very messy boards may miss items or need a fix. The second AI step corrects Bengali spelling, improves English dish names and groups, using the street-food reference list, and the owner can edit every item after import. Dishes that are not in the reference list still depend on the AI and may need a small edit.
- The owner editor uses compact labelled rows and a long list scrolls on a phone; search and bulk group change are not built yet.
- Prices show in ₹ only. One menu per stall; no sizes or variants yet.
- Demo menu is shared, so changes made by visitors to `/admin/demo` persist. The team can reset it from the Cloudflare dashboard by clearing the demo Durable Object storage.
- Next: WhatsApp share button for the menu link, "open now / closed" status by hours, and a print-friendly QR poster.

## Team and event

- HackDay TIU, Techno India University, Kolkata — Sunday 20 December 2026, 12:00–4:00 PM IST.
- Built during the hacking window. All work on this project happened between 12:00 and 4:00 PM; the repo was created after 12:00.
- Commits show the build history: Worker app first, then AI improvements after live testing.
