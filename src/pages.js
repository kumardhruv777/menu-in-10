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
<meta name="description" content="Menu in 10: a clean menu link and QR code for your stall, in 10 minutes." />
<link rel="stylesheet" href="/style.css" />
<link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🍽️</text></svg>" />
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
<main class="wrap">
  <section class="hero">
    <span class="hero-badge">Built for street stalls in Kolkata</span>
    <h1>A clean menu link for your stall. <span>In 10 minutes.</span></h1>
    <p class="lead">Type or photograph your price list. AI makes it neat. Share one link and a QR code with customers. Mark items sold out in one tap.</p>
    <div class="chips">
      <span class="chip">No app</span>
      <span class="chip">No login</span>
      <span class="chip">English + বাংলা</span>
      <span class="chip">Works on any phone</span>
    </div>
  </section>
  <section class="grid2">
    <div class="card demo-card">
      <div class="eyebrow">See it working</div>
      <h2>Raju Chola Kulcha &amp; Idli Stall</h2>
      <p class="muted">Demo stall at TIU Gate. Open the customer menu, or open the owner view with PIN <b>1234</b>.</p>
      <div class="demo-actions">
        <a class="btn btn-primary" href="/m/demo">Open customer menu →</a>
        <a class="btn btn-ghost" href="/admin/demo">Owner demo (PIN 1234)</a>
      </div>
      <div class="demo-qr">
        <img src="/qr/demo.svg" alt="QR code for the demo menu" width="120" height="120" />
        <span>Scan to open on a phone.<br>Same link works for every customer.</span>
      </div>
    </div>
    <div class="card">
      <div class="eyebrow">Make yours</div>
      <h2>Create your menu</h2>
      <form id="create-form" autocomplete="off">
        <label>Stall or shop name <span class="req">*</span>
          <input name="name" maxlength="50" required placeholder="e.g. Shankar Vada &amp; Idli Stall" />
        </label>
        <label>Name in Bengali <span class="opt">(optional)</span>
          <input name="nameBn" maxlength="60" placeholder="e.g. শঙ্কর বড়া ও ইডলি স্টল" />
        </label>
        <label>Location or hours <span class="opt">(optional)</span>
          <input name="tagline" maxlength="80" placeholder="e.g. TIU Gate 1 · 8 AM to 8 PM" />
        </label>
        <label>4-digit owner PIN <span class="req">*</span>
          <input name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required placeholder="1234" />
          <span class="help">You need this PIN to edit the menu or mark items sold out.</span>
        </label>
        <label>Paste your price list <span class="opt">(optional — AI will clean it)</span>
          <textarea name="roughList" rows="4" placeholder="chola kulcha 40&#10;vada 20&#10;idli 25&#10;chai 10"></textarea>
        </label>
        <p id="form-msg" class="form-msg" role="status"></p>
        <button class="btn btn-primary btn-block" type="submit">Create my menu →</button>
        <p class="help center">Free. Takes about a minute.</p>
      </form>
    </div>
  </section>
  <section class="steps">
    <div class="step"><span>1</span><h3>Add your list</h3><p>Type it, paste it, or upload a photo of your price board. AI tidies names, prices and groups.</p></div>
    <div class="step"><span>2</span><h3>Share one link</h3><p>Print the QR or send the link on WhatsApp. Customers see the live menu with no app.</p></div>
    <div class="step"><span>3</span><h3>Update any time</h3><p>Out of vada? Tap "Mark sold out". Change a price in seconds. The link stays the same.</p></div>
  </section>
</main>
<footer class="foot"><div class="wrap">Built at HackDay TIU · Cloudflare Workers · Durable Objects · Workers AI</div></footer>`;
  return layout({ title: "Menu in 10 · A clean menu link for your stall", body, script: "/landing.js" });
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
      ${it.soldOut ? `<span class="sold-tag">Sold out today</span>` : ""}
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
    <div class="wrap" style="max-width:700px">
      <div class="menu-top-bar">
        <a class="menu-brand" href="/"><span class="brand-mark">10</span> Menu in 10</a>
        <span class="live-badge"><span class="live-dot"></span> Live · updated <span id="live-updated">${esc(formatIst(menu.updatedAt))}</span></span>
      </div>
      <div class="menu-hero">
        <div class="eyebrow">Today's menu</div>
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
      <span>Prices in ₹ · This menu updates live.</span>
      <a href="/admin/${esc(menu.slug)}">Stall owner? Edit menu</a>
    </div>
    <p class="menu-note" style="justify-content:center;text-align:center;margin-top:6px;border-top:0">Made with <a href="/">Menu in 10</a> · Cloudflare Workers + Workers AI</p>
  </main>
</div>`;
  return layout({ title: `${menu.name} · Menu`, body, script: "/menu.js" });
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
  <div class="card gate"><p class="muted">Loading…</p></div>
</main>
<div id="toast" class="toast" role="status" aria-live="polite"></div>`;
  return layout({ title: "Owner · Menu in 10", body, script: "/admin.js" });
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
    <div class="eyebrow">404</div>
    <h2>This menu was not found</h2>
    <p class="muted">The link may be wrong, or the menu does not exist.</p>
    <a class="btn btn-primary" href="/">Go to home</a>
  </div>
</main>`;
  return layout({ title: "Not found · Menu in 10", body });
}
