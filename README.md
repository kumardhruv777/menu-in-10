# Menu in 10

**A live menu link and QR code for a street food stall, made in 10 minutes.**

Built at **HackDay TIU** (MLH, Techno India University, Kolkata) on **20 December 2026**.

- **Live app:** https://menu-in-10.kumardhruv.workers.dev
- **Demo customer menu:** https://menu-in-10.kumardhruv.workers.dev/m/demo
- **Demo owner view:** https://menu-in-10.kumardhruv.workers.dev/admin/demo (PIN **1234**)
- **Repo:** https://github.com/kumardhruv777/menu-in-10

![Landing page](docs/landing.png)

| Demo menu on a phone | Owner editor |
| --- | --- |
| ![Customer menu](docs/menu-demo-mobile.png) | ![Owner editor](docs/admin-editor.png) |

## The user and the problem

**User:** small food stalls outside the Techno India University gate. They sell chola kulcha, vada, idli, tea and snacks. The demo stall is **Raju Chola Kulcha & Idli Stall**, with a sample menu of gate-stall items and prices.

**Problem:** most stalls have no printed menu and no online menu. Customers keep asking what is available and what it costs. The owner is busy cooking and serving. They do not have time to build a website or keep a PDF menu current. When a dish runs out, customers have no way to know.

**What changes:** the owner gets one public link and a QR code in minutes. They type, paste or photograph their price list. Workers AI turns it into a clean bilingual menu. When a dish finishes, one tap marks it **Sold out** on the live page.

## What it does

- **Create a menu in two minutes.** Enter a stall name, an optional Bengali name, a location or hours line, and a 4-digit PIN. Paste a rough price list and AI cleans it at once.
- **Customer menu** (`/m/<stall>`): fast, mobile-first page. Items are grouped by category. Each item shows English, Bengali and a price in ₹. Sold-out items stay visible, greyed out and struck through, with a red Sold out tag. No app and no login.
- **Owner editor** (`/admin/<stall>`): locked by the 4-digit PIN. It shows the public link and a QR code to print or download.
- **Add with AI from text.** Paste a rough list like `chola kulcha 40, vada 20, idli 25`. Workers AI returns clean items with fixed spelling, prices, Bengali names and groups.
- **Add with AI from a photo.** The photo step reads only visible menu lines. It ignores the board title, stall name and section headings. A second step cleans names, Bengali spelling, prices and groups. If the second reply changes the item count, the app keeps the copied lines and does not add anything.
- **Street-food reference list.** About 55 popular Kolkata items give the exact English name, Bengali spelling and group. The list feeds the prompts and also runs in code after the AI reply. So `আলুর ডম` becomes `আলুর দম`, Aloo Paratha goes to Snacks, and Dahi Vada goes to Chola & Chaat. A dish printed in both English and Bengali is added once.
- **Signage-style UI.** Bold yellow, ink black and red, plus poster type, hard shadows and ticket-like menu cards. The landing page puts your own shop form before the demo stall. The menu page has sticky category chips, item counts, tag-like prices and clear sold-out styling.
- **Edit, add and delete items.** Change a name or price, add an item by hand, or remove an item. The customer menu updates live every 2 seconds, or at once in another tab on the same phone, with no reload.
- **Sold out in one tap.** The item stays on the menu so customers know it exists. Other phones see the change within about 2 seconds.
- **QR code.** The Worker builds a real SVG QR code that points to the public menu link. The link never changes, so a printed QR stays valid.
- **Fallback.** If Workers AI is busy on a text list, a simple line parser adds the items. A photo error tells the owner to take a closer photo or type the list.

## How it works

```
Browser (phone or laptop)
   │  static pages and JS from Cloudflare Workers Static Assets
   ▼
Cloudflare Worker (src/index.js)
   ├─ /                landing page and create form
   ├─ /m/<slug>        customer menu (server-rendered HTML)
   ├─ /admin/<slug>    owner editor (PIN gate in the browser)
   ├─ /qr/<slug>.svg   QR code (qrcode-generator, server-side SVG)
   ├─ /api/menus/...   JSON API
   │      ├── Workers AI (env.AI)
   │      │     ├─ text:   llama-3.3-70b-instruct-fp8-fast
   │      │     └─ vision: llama-3.2-11b-vision-instruct
   │      │                llama-4-scout-17b-16e-instruct (fallback)
   │      │
   │      └── Durable Object, one per stall (MenuRoom)
   │             storage key: menu -> { name, nameBn, tagline, salt, pinHash, items[], updatedAt }
   │
   └─ /menu.js         polls the public menu API every 2 seconds and re-renders on change
```

- **One Worker, no framework.** Plain ES modules on the server. Vanilla HTML, CSS and JS in `public/`.
- **Data:** one JSON document per stall in a SQLite-backed Durable Object. Durable Object storage is strongly consistent, so the next read after a sold-out change sees it at once. The demo stall seeds 17 sample items on first use. The live demo has 19 items in total after photo tests.
- **Live customer menu:** server-rendered HTML works without JavaScript. With JavaScript on, the page checks `/api/menus/<slug>` every 2 seconds and updates when `updatedAt` changes. Same-browser tabs get an instant message through `BroadcastChannel`.
- **Owner login:** the browser sends the 4-digit PIN in an `x-admin-pin` header. The Worker hashes `salt:PIN` with SHA-256 and compares it before any editor read or write. The PIN is stored in `sessionStorage` only, so closing the tab locks the editor.
- **Photo pipeline:** step 1 asks the vision model to copy visible lines into JSON, with no dish examples and no reference list in the prompt. Step 2 cleans each line and must return the same count in the same order. The code filters obvious board headers and rejects the tidy reply if the count changes. If the code reference list already knows every copied line, step 2 is skipped, so common stall items load in about 5 seconds. The browser shrinks the photo to 1100 px before upload to cut wait time.

## Tech stack, libraries, APIs and AI tools

As required by the HackDay TIU rules:

**AI coding tool**
- **Freebuff** (AI coding agent "Buffy"): planning, code, terminal checks, tests and deploy commands.

**Design and writing skills used during the build**
- **Anthropic frontend-design**: visual direction, type and layout choices.
- **UIZZE anti-ui-slop**: product-specific UI checks and finish gate.
- **Peter Yang no-ai-slop**: plain copy for the UI and README.

**Cloudflare platform (free plan)**
- **Cloudflare Workers**: app server and API.
- **Workers Static Assets**: CSS and JS files.
- **Cloudflare Durable Objects**: menu storage, one object per stall, SQLite-backed.
- **Workers AI**: text and photo features through the `AI` binding.
- **workers.dev**: public hosting.

**Models (Workers AI)**
- `@cf/meta/llama-3.3-70b-instruct-fp8-fast`: cleans rough text lists and photo lines, fixes Bengali spelling, improves English dish names and assigns groups.
- `@cf/meta/llama-3.2-11b-vision-instruct`: reads menu photos.
- `@cf/meta/llama-4-scout-17b-16e-instruct`: fallback vision model.

**Libraries**
- [`qrcode-generator`](https://www.npmjs.com/package/qrcode-generator): QR code SVG generation.
- [`wrangler`](https://developers.cloudflare.com/workers/wrangler/): build and deploy CLI (dev tool only).
- No frontend framework and no CSS framework. The pages use plain HTML, CSS and JavaScript.
- Google Fonts: Anton, DM Sans and Hind Siliguri (typefaces only).

**Other tools**
- GitHub: public repo and commit history.
- Node.js and npm: local tooling.
- Python (Pillow): made test price-board images for the vision tests. Not part of the app.

**APIs**
- Internal JSON API under `/api/menus`: create menu, admin read, AI parse, add, update and delete item.
- No third-party APIs, no tracking and no analytics.

## Security and privacy

- Stored in Durable Object storage: stall name, item names, prices, groups, salt and PIN hash. The app collects no customer data and sets no cookies.
- The 4-digit PIN is short by design so a busy owner can use it. It stops casual edits from the customer page. It is salted and hashed, never stored in plain text.
- All user text is HTML-escaped before it is rendered.
- Input limits: name 50 chars, Bengali name 60, tagline 80, item name 60, category 24, price 0 to 100000, rough list 4000 chars. Photos must be JPG, PNG, WebP or GIF data URLs under about 4.5 MB. AI imports cap at 40 items.
- Cloudflare and GitHub tokens live in the build environment secret store and are never committed.

## Run it yourself

```bash
npm install
npx wrangler dev        # local dev
npx wrangler deploy     # deploy (needs CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID)
```

`wrangler.jsonc` sets up the `AI` binding, the `MENU_DO` Durable Object binding and the `public/` assets folder. Each Cloudflare account gets its own Durable Object namespace on first deploy. No external database is needed.

## How it maps to the judging criteria

- **Works (30%)**: a judge opens `/m/demo` on a phone and reads the menu without help. The owner flow was tested in a browser: create a stall from the landing page, open the editor, mark an item sold out, add items with AI, and watch the customer page update in about 2 seconds without a reload. A wrong PIN is blocked. Live tests on three photo boards returned only the visible items: a Bengali board gave Dahi Vada, Papri Chaat, Luchi and Alur Dom and Aloo Paratha; an English board gave six items; a board with non-catalog dishes gave four items with no extras. Board titles were dropped.
- **Useful (30%)**: named real user, food stalls outside the TIU gate. Real pain: repeated price questions and no time to build a site. Clear change: one link and QR, AI-built menu, one-tap sold-out, English and Bengali names for local customers.
- **Technical (25%)**: single Worker with a PIN-protected JSON API, strongly consistent Durable Object storage, live-refreshing customer pages, server-rendered HTML, SVG QR generation, Workers AI for text and photos, a guarded two-step photo pipeline, and fallbacks.
- **Originality (15%)**: a tool shaped for Indian street stalls rather than restaurants. Photo-to-menu from a hand-written price board, bilingual by default, QR on the cart, and a sold-out toggle instead of complex inventory.

## Known limits and next steps

- A 4-digit PIN is easy to guess if someone tries hard. Next: longer PIN or magic-link login, plus rate limiting.
- Photo reading works best on clear printed or neatly handwritten lists. Messy boards may miss items. The owner can edit every item after import.
- The owner editor uses compact rows. A long list scrolls on a phone. Search and bulk group change are not built yet.
- Prices show in ₹ only. One menu per stall. No sizes or variants yet.
- The demo menu is shared, so visitor edits to `/admin/demo` persist. The team can reset it by clearing the demo Durable Object storage in the Cloudflare dashboard.
- Next: WhatsApp share button, open/closed status by hours, and a print-friendly QR poster.

## Team and event

- HackDay TIU, Techno India University, Kolkata, Sunday 20 December 2026, 12:00 to 4:00 PM IST.
- All work happened during the hacking window. The repo was created after 12:00.
- Commits show the build history: Worker app first, then AI fixes and UI redesigns after live tests.
