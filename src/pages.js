export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

export function layout({ title, body, script = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="Menu in 10 turns a street stall price list into a live bilingual menu and QR code in 10 minutes." />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Anton&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&family=Hind+Siliguri:wght@400;600&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="/style.css" />
<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22><rect width=%2264%22 height=%2264%22 rx=%2212%22 fill=%22%23FFC72C%22/><text x=%2232%22 y=%2245%22 font-family=%22Arial Black,Arial%22 font-size=%2230%22 font-weight=%22900%22 text-anchor=%22middle%22 fill=%22%2312151A%22>10</text></svg>" />
</head>
<body>
${body}
${script ? `<script src="${script}"></script>` : ""}
</body>
</html>`;
}

export function landingPage() {
  const body = `
<header class="top">
  <div class="wrap top-inner">
    <a class="brand" href="/"><span class="brand-mark">10</span> Menu in 10</a>
    <span class="pill">Cloudflare Workers + Workers AI</span>
  </div>
</header>
<main>
  <section class="hero-band">
    <div class="wrap hero-grid">
      <div class="hero">
        <span class="hero-kicker">For food stalls and small shops in Kolkata</span>
        <h1>Turn your price board into a live menu in 10 minutes.</h1>
        <p class="lead">Type, paste or photograph your price list. AI fixes the spellings, adds Bengali names and groups the dishes. You get one link and a QR code.</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#create">Make your menu</a>
          <a class="btn btn-ghost" href="/m/demo">Open the demo menu</a>
        </div>
        <p class="hero-note">Works in a phone browser. No app, no sign-up.</p>
      </div>
      <aside class="board-card" aria-label="Sample demo menu">
        <div class="board-top">
          <span class="live-badge"><span class="live-dot"></span> Live menu</span>
          <span class="board-tag">Demo</span>
        </div>
        <h2>Raju Chola Kulcha &amp; Idli Stall</h2>
        <p class="board-bn">রাজু ছোলা কুলচা ও ইডলি স্টল</p>
        <ul class="board-list">
          <li><span>Chola Kulcha (2 pcs)</span><b>₹40</b></li>
          <li><span>Idli (2 pcs)</span><b>₹25</b></li>
          <li><span>Vada (2 pcs)</span><b>₹20</b></li>
          <li class="out"><span>Egg Toast <em>Sold out</em></span><b>₹25</b></li>
        </ul>
        <div class="board-foot">
          <img src="/qr/demo.svg" alt="QR code for the demo menu" width="72" height="72" />
          <div><b>Scan for the full menu</b><span>/m/demo</span></div>
        </div>
      </aside>
    </div>
  </section>

  <section class="wrap grid2">
    <div class="card" id="create">
      <span class="eyebrow">Start here</span>
      <h2>Make your menu</h2>
      <form id="create-form" autocomplete="off">
        <label>Stall or shop name <span class="req">*</span>
          <input name="name" maxlength="50" required placeholder="e.g. Shankar Vada &amp; Idli Stall" />
        </label>
        <label>Name in Bengali <span class="opt">(optional)</span>
          <input name="nameBn" maxlength="60" placeholder="e.g. শঙ্কর বড়া ও ইডলি স্টল" />
        </label>
        <label>Location or hours <span class="opt">(optional)</span>
          <input name="tagline" maxlength="80" placeholder="e.g. TIU Gate 1, 8 AM to 8 PM" />
        </label>
        <label>4-digit owner PIN <span class="req">*</span>
          <input name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required placeholder="1234" />
          <span class="help">You need this PIN to edit the menu or mark items sold out.</span>
        </label>
        <label>Paste your price list <span class="opt">(optional, AI will clean it)</span>
          <textarea name="roughList" rows="4" placeholder="chola kulcha 40&#10;vada 20&#10;idli 25&#10;chai 10"></textarea>
        </label>
        <p id="form-msg" class="form-msg" role="status"></p>
        <button class="btn btn-primary btn-block" type="submit">Create my menu</button>
        <p class="help center">Takes about a minute.</p>
      </form>
    </div>

    <div class="card demo-card">
      <span class="eyebrow">See it working</span>
      <h2>Raju Chola Kulcha &amp; Idli Stall</h2>
      <p class="muted">Sample stall at TIU Gate. Open the customer menu, or open the owner view with PIN <b>1234</b>.</p>
      <div class="demo-actions">
        <a class="btn btn-primary" href="/m/demo">Open customer menu</a>
        <a class="btn btn-ghost" href="/admin/demo">Open owner demo (PIN 1234)</a>
      </div>
      <div class="demo-qr">
        <img src="/qr/demo.svg" alt="QR code for the demo menu" width="96" height="96" />
        <span><b>Scan to open on a phone.</b><br>One link works for every customer.</span>
      </div>
    </div>
  </section>

  <section class="wrap steps">
    <div class="step"><span>1</span><h3>Add your list</h3><p>Type one item per line, paste a list, or upload a photo of your board. AI cleans the names, prices, Bengali and groups.</p></div>
    <div class="step"><span>2</span><h3>Share the link</h3><p>Print the QR for your stall or send the link on WhatsApp. Customers open it in a browser with no app.</p></div>
    <div class="step"><span>3</span><h3>Update any time</h3><p>Tap Mark sold out when a dish runs out. The page changes on every phone within two seconds. Change prices any time.</p></div>
  </section>
</main>
<footer class="foot"><div class="wrap">Menu in 10. Built at HackDay TIU 2026 with Cloudflare Workers, Durable Objects and Workers AI.</div></footer>`;
  return layout({ title: "Menu in 10: live menu and QR for your stall", body, script: "/landing.js" });
}

function formatIst(iso) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function itemHtml(it) {
  const price =
    it.price === null || it.price === undefined
      ? `<div class="mi-price ask">Ask</div>`
      : `<div class="mi-price"><span class="rupee">₹</span>${esc(it.price)}</div>`;
  return `<div class="menu-item ${it.soldOut ? "soldout" : ""}">
    <div class="mi-main">
      <div class="mi-name">${esc(it.name)}</div>
      ${it.nameBn ? `<div class="mi-bn">${esc(it.nameBn)}</div>` : ""}
      ${it.soldOut ? `<span class="sold-tag">Sold out</span>` : ""}
    </div>
    ${price}
  </div>`;
}

export function menuPage(menu) {
  const items = menu.items || [];
  const groups = [];
  const byCat = new Map();
  for (const it of items) {
    const c = it.category || "Menu";
    if (!byCat.has(c)) {
      byCat.set(c, []);
      groups.push([c, byCat.get(c)]);
    }
    byCat.get(c).push(it);
  }
  const nav = groups.length
    ? `<nav class="cat-nav" aria-label="Menu groups">${groups
        .map(([cat], i) => `<a class="cat-chip" href="#cat-${i + 1}">${esc(cat)}</a>`)
        .join("")}</nav>`
    : "";
  const sections = groups
    .map(
      ([cat, list], i) => `
    <section class="cat" id="cat-${i + 1}">
      <div class="cat-head">
        <h2 class="cat-title">${esc(cat)}</h2>
        <span class="cat-count">${list.length} ${list.length === 1 ? "item" : "items"}</span>
      </div>
      <div class="menu-card">${list.map(itemHtml).join("")}</div>
    </section>`
    )
    .join("");

  const body = `
<div class="menu-page">
  <header class="menu-top">
    <div class="wrap" style="max-width:760px">
      <div class="menu-top-bar">
        <a class="menu-brand" href="/"><span class="brand-mark">10</span> Menu in 10</a>
        <span class="live-badge"><span class="live-dot"></span> Live, updated <span id="live-updated">${esc(formatIst(menu.updatedAt))}</span></span>
      </div>
      <div class="menu-hero">
        <span class="eyebrow">Today's menu</span>
        <h1>${esc(menu.name)}</h1>
        ${menu.nameBn ? `<p class="bn">${esc(menu.nameBn)}</p>` : ""}
        ${menu.tagline ? `<p class="tagline">${esc(menu.tagline)}</p>` : ""}
      </div>
    </div>
  </header>
  <main class="wrap menu-body">
    <div id="menu-sections" data-slug="${esc(menu.slug)}" data-updated="${esc(menu.updatedAt || "")}">
      ${items.length ? nav + sections : `<div class="menu-card menu-empty"><b>Menu coming soon.</b><br>Please ask the owner for prices.</div>`}
    </div>
    <div class="menu-note">
      <span>Prices in ₹. This page updates live.</span>
      <a href="/admin/${esc(menu.slug)}">Stall owner? Edit menu</a>
    </div>
    <p class="menu-note" style="justify-content:center;text-align:center;margin-top:6px;border-top:0">Made with <a href="/">Menu in 10</a></p>
  </main>
</div>`;
  return layout({ title: `${menu.name} | Menu`, body, script: "/menu.js" });
}

export function adminPage(slug) {
  const body = `
<header class="top">
  <div class="wrap top-inner">
    <a class="brand" href="/"><span class="brand-mark">10</span> Menu in 10</a>
    <span class="pill">Owner view</span>
  </div>
</header>
<main class="wrap narrow" id="app" data-slug="${esc(slug)}">
  <div class="card gate"><p class="muted">Loading...</p></div>
</main>
<div id="toast" class="toast" role="status" aria-live="polite"></div>`;
  return layout({ title: "Owner | Menu in 10", body, script: "/admin.js" });
}

export function notFoundPage() {
  const body = `
<header class="top">
  <div class="wrap top-inner">
    <a class="brand" href="/"><span class="brand-mark">10</span> Menu in 10</a>
  </div>
</header>
<main class="wrap narrow">
  <div class="card gate">
    <span class="eyebrow">404</span>
    <h2>This menu was not found</h2>
    <p class="muted">The link may be wrong, or the menu does not exist.</p>
    <a class="btn btn-primary" href="/">Go to home</a>
  </div>
</main>`;
  return layout({ title: "Not found | Menu in 10", body });
}
