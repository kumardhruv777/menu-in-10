const app = document.getElementById("app");
const toastEl = document.getElementById("toast");
const slug = app.dataset.slug;
const PIN_KEY = "menu10:pin:" + slug;

let pin = sessionStorage.getItem(PIN_KEY) || "";
let menu = null;
let busy = false;
let toastTimer = null;

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));

const $ = (sel, root = document) => root.querySelector(sel);

function toast(text, kind) {
  toastEl.textContent = text;
  toastEl.className = "toast show" + (kind === "bad" ? " bad" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.className = "toast";
  }, 3600);
}

async function api(path, opts = {}) {
  const headers = Object.assign({}, opts.headers || {});
  if (pin) headers["x-admin-pin"] = pin;
  if (opts.body && !(opts.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(opts.body);
  }
  const res = await fetch(path, Object.assign({}, opts, { headers }));
  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    const err = new Error((data && data.error) || "Request failed (" + res.status + ")");
    err.status = res.status;
    throw err;
  }
  return data;
}

function pingLive() {
  try {
    if ("BroadcastChannel" in window) {
      const ch = new BroadcastChannel("menu10:live:" + slug);
      ch.postMessage({ type: "update" });
      ch.close();
    }
  } catch {
    // Same-browser tab refresh is optional. Other phones poll every 2 seconds.
  }
}

async function withBusy(btn, label, fn) {
  if (busy) return;
  busy = true;
  const old = btn ? btn.textContent : "";
  if (btn) {
    btn.disabled = true;
    btn.textContent = label;
  }
  try {
    await fn();
    pingLive();
  } catch (e) {
    toast((e && e.message) || "Something went wrong. Try again.", "bad");
  } finally {
    busy = false;
    if (btn) {
      btn.disabled = false;
      btn.textContent = old;
    }
  }
}

/* ---------- PIN gate ---------- */

function renderGate(message) {
  app.innerHTML = `
  <div class="card gate">
    <div class="eyebrow">Owner login</div>
    <h2>Enter your 4-digit PIN</h2>
    <p class="muted">The PIN keeps your menu safe. Customers cannot edit without it.</p>
    <form id="pin-form" autocomplete="off">
      <input id="pin-input" class="pin-input" name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required placeholder="••••" />
      <p class="form-msg bad" id="pin-msg">${esc(message || "")}</p>
      <button class="btn btn-primary btn-block" type="submit">Open editor</button>
    </form>
    <p class="help center"><a href="/">← Back to home</a> · Demo PIN is 1234</p>
  </div>`;
  const input = $("#pin-input");
  input.addEventListener("input", () => {
    input.value = input.value.replace(/[^0-9]/g, "").slice(0, 4);
  });
  $("#pin-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (!/^[0-9]{4}$/.test(value)) {
      $("#pin-msg").textContent = "PIN must be 4 digits.";
      return;
    }
    pin = value;
    try {
      const data = await api(`/api/menus/${slug}/admin`);
      sessionStorage.setItem(PIN_KEY, pin);
      menu = data.menu;
      renderEditor();
    } catch (err) {
      pin = "";
      $("#pin-msg").textContent =
        err.status === 401 ? "Wrong PIN. Try again." : "Could not load the menu. Refresh and try again.";
    }
  });
  input.focus();
}

/* ---------- Editor ---------- */

function publicUrl() {
  return location.origin + "/m/" + slug;
}

function itemGroupsHtml(items) {
  if (!items.length) {
    return `<div class="card"><p class="muted" style="margin:0">No items yet. Add with AI above, or add one by hand below.</p></div>`;
  }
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
  return groups
    .map(
      ([cat, list]) => `
    <div class="item-group">
      <div class="cat-head">
        <h2 class="cat-title">${esc(cat)}</h2>
        <span class="cat-count">${list.length} ${list.length === 1 ? "item" : "items"}</span>
      </div>
      ${list.map(itemRow).join("")}
    </div>`
    )
    .join("");
}

function itemRow(it) {
  const price = it.price === null || it.price === undefined ? "" : esc(it.price);
  return `
  <div class="item-row ${it.soldOut ? "soldout" : ""}" data-id="${esc(it.id)}">
    <label class="f-name"><span>Name</span><input data-f="name" value="${esc(it.name)}" maxlength="60" /></label>
    <label class="f-bn"><span>Bengali</span><input data-f="nameBn" value="${esc(it.nameBn || "")}" maxlength="60" /></label>
    <label class="f-price"><span>Price ₹</span><input data-f="price" inputmode="numeric" value="${price}" placeholder="Ask" maxlength="6" /></label>
    <label class="f-cat"><span>Group</span><input data-f="category" value="${esc(it.category || "")}" maxlength="24" /></label>
    <div class="item-actions">
      ${it.soldOut ? '<span class="badge">Sold out</span>' : ""}
      <button class="btn btn-sm btn-primary" type="button" data-act="save">Save</button>
      <button class="btn btn-sm btn-ghost" type="button" data-act="toggle">${it.soldOut ? "Mark available" : "Mark sold out"}</button>
      <button class="btn btn-sm btn-danger" type="button" data-act="delete">Delete</button>
    </div>
  </div>`;
}

function renderItems() {
  const items = menu.items || [];
  const box = $("#items");
  if (box) box.innerHTML = itemGroupsHtml(items);
  const count = app.querySelector(".count");
  if (count) count.textContent = items.length;
}

function renderEditor() {
  const items = menu.items || [];
  app.innerHTML = `
  <div class="editor-head">
    <div>
      <div class="eyebrow">Owner view</div>
      <h1>${esc(menu.name)}</h1>
      ${menu.nameBn ? `<p class="bn">${esc(menu.nameBn)}</p>` : ""}
    </div>
    <div class="head-actions">
      <a class="btn btn-primary btn-sm" href="/m/${esc(slug)}" target="_blank" rel="noopener">Open customer menu ↗</a>
      <button class="btn btn-ghost btn-sm" id="lock" type="button">Lock</button>
    </div>
  </div>

  <div class="card share-card">
    <div class="qr-box"><img src="/qr/${esc(slug)}.svg" alt="Menu QR code" width="132" height="132" /></div>
    <div class="share-info">
      <div class="eyebrow">Your public link</div>
      <code class="url" id="public-url">${esc(publicUrl())}</code>
      <div class="row-actions">
        <button class="btn btn-sm btn-ghost" id="copy-link" type="button">Copy link</button>
        <a class="btn btn-sm btn-ghost" href="/qr/${esc(slug)}.svg" download="menu-qr-${esc(slug)}.svg">Download QR (SVG)</a>
      </div>
      <p class="help" style="margin:0">Stick the QR on your stall. Customers scan it to see this menu. The link never changes.</p>
    </div>
  </div>

  <div class="card">
    <div class="eyebrow">Fastest way to add items</div>
    <h2>Add with AI</h2>
    <p class="muted">Paste a rough list or upload a photo of your price board. AI cleans names, Bengali spelling, prices and groups. Check the prices after.</p>
    <div class="ai-grid">
      <div class="ai-panel">
        <h3><span class="ai-icon">✎</span> Paste a price list</h3>
        <p>Type or paste one item per line, like “chola kulcha 40”.</p>
        <label>Rough price list
          <textarea id="ai-text" rows="3" placeholder="chola kulcha 40&#10;vada 20&#10;idli 25&#10;chai 10"></textarea>
        </label>
        <button class="btn btn-primary" id="ai-text-btn" type="button">Clean list with AI</button>
      </div>
      <div class="ai-panel">
        <h3><span class="ai-icon">◉</span> Upload a photo</h3>
        <p>Use a clear photo of your handwritten or printed price board.</p>
        <label class="upload-box">
          <input type="file" id="ai-photo" accept="image/*" />
          <span class="upload-icon">📷</span>
          <span><b>Choose a photo</b><small>JPG, PNG or WebP · take a photo or pick one</small></span>
        </label>
      </div>
    </div>
    <p id="ai-status" class="form-msg" role="status" style="margin-top:12px;margin-bottom:0"></p>
  </div>

  <div class="items-head">
    <h2>Menu items <span class="count">${items.length}</span></h2>
    <p class="muted">Edit a price or name, then press Save. Sold out items still show to customers, greyed out.</p>
  </div>
  <div id="items">${itemGroupsHtml(items)}</div>

  <div class="card">
    <h2>Add an item by hand</h2>
    <form id="add-form" class="add-form" autocomplete="off">
      <input name="name" placeholder="Item name (English) *" maxlength="60" required />
      <input name="nameBn" placeholder="Bengali name (optional)" maxlength="60" />
      <input name="price" placeholder="Price ₹" inputmode="numeric" pattern="[0-9]*" maxlength="6" />
      <input name="category" placeholder="Group" maxlength="24" value="Snacks" />
      <button class="btn btn-primary" type="submit">Add item</button>
    </form>
  </div>`;

  wireEditor();

  if (location.search.includes("new=1")) {
    toast("Menu created. Share the link and QR, or add items with AI.", "ok");
  }
}

function readRow(row) {
  const get = (f) => row.querySelector('[data-f="' + f + '"]').value.trim();
  const name = get("name");
  if (!name) return { error: "Item name cannot be empty." };
  const priceRaw = get("price").replace(/[^0-9]/g, "");
  const price = priceRaw === "" ? null : Number(priceRaw);
  if (price !== null && (price < 0 || price > 100000)) {
    return { error: "Price must be between 0 and 100000." };
  }
  return {
    body: {
      name,
      nameBn: get("nameBn"),
      price,
      category: get("category") || "Menu",
    },
  };
}

function wireEditor() {
  $("#lock").addEventListener("click", () => {
    sessionStorage.removeItem(PIN_KEY);
    pin = "";
    menu = null;
    renderGate("");
  });

  $("#copy-link").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(publicUrl());
      toast("Link copied", "ok");
    } catch {
      toast("Could not copy. Select the link and copy it manually.", "bad");
    }
  });

  $("#items").addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const row = btn.closest(".item-row");
    const id = row.dataset.id;
    const item = (menu.items || []).find((i) => i.id === id);
    if (!item) return;
    const act = btn.dataset.act;

    if (act === "delete") {
      if (!confirm(`Delete "${item.name}" from the menu?`)) return;
      await withBusy(btn, "Deleting…", async () => {
        const data = await api(`/api/menus/${slug}/items/${id}`, { method: "DELETE" });
        menu = data.menu;
        renderItems();
        toast("Item deleted", "ok");
      });
      return;
    }

    if (act === "toggle") {
      await withBusy(btn, "Saving…", async () => {
        const data = await api(`/api/menus/${slug}/items/${id}`, {
          method: "PUT",
          body: { soldOut: !item.soldOut },
        });
        menu = data.menu;
        renderItems();
        toast(
          item.soldOut ? item.name + " is back on the menu" : item.name + " is marked sold out",
          "ok"
        );
      });
      return;
    }

    if (act === "save") {
      const read = readRow(row);
      if (read.error) {
        toast(read.error, "bad");
        return;
      }
      await withBusy(btn, "Saving…", async () => {
        const data = await api(`/api/menus/${slug}/items/${id}`, { method: "PUT", body: read.body });
        menu = data.menu;
        renderItems();
        toast("Saved. The customer menu is updated.", "ok");
      });
    }
  });

  $("#ai-text-btn").addEventListener("click", async () => {
    const text = $("#ai-text").value;
    if (text.trim().length < 2) {
      toast("Paste a rough list first.", "bad");
      return;
    }
    await withBusy($("#ai-text-btn"), "AI is cleaning the list…", async () => {
      const data = await api(`/api/menus/${slug}/ai-parse`, { method: "POST", body: { text } });
      menu = data.menu;
      renderItems();
      $("#ai-text").value = "";
      toast(
        `Added ${data.added} item${data.added === 1 ? "" : "s"} with AI. Check the prices below.` +
          (data.notice ? " " + data.notice : ""),
        "ok"
      );
    });
  });

  $("#ai-photo").addEventListener("change", async (e) => {
    const input = e.target;
    const file = input.files && input.files[0];
    if (!file) return;
    const status = $("#ai-status");
    if (!/^image\//.test(file.type)) {
      status.textContent = "Please choose an image file.";
      status.className = "form-msg bad";
      input.value = "";
      return;
    }
    if (busy) {
      input.value = "";
      return;
    }
    busy = true;
    input.disabled = true;
    status.textContent = "Reading the photo with AI… this can take 10 to 25 seconds.";
    status.className = "form-msg";
    try {
      const dataUrl = await fileToDataUrl(file, 1400);
      const data = await api(`/api/menus/${slug}/ai-parse`, { method: "POST", body: { image: dataUrl } });
      menu = data.menu;
      renderItems();
      pingLive();
      status.textContent = "";
      input.value = "";
      toast(
        `Added ${data.added} item${data.added === 1 ? "" : "s"} from the photo. Check the prices below.`,
        "ok"
      );
    } catch (err) {
      status.textContent =
        (err && err.message) || "Could not read the photo. Try a clearer photo, or type the list instead.";
      status.className = "form-msg bad";
      input.value = "";
    } finally {
      busy = false;
      input.disabled = false;
    }
  });

  $("#add-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    if (!name) {
      toast("Item name is required.", "bad");
      return;
    }
    const priceRaw = String(fd.get("price") || "").replace(/[^0-9]/g, "");
    const body = {
      name,
      nameBn: String(fd.get("nameBn") || "").trim(),
      price: priceRaw === "" ? null : Number(priceRaw),
      category: String(fd.get("category") || "").trim() || "Menu",
    };
    const btn = form.querySelector('button[type="submit"]');
    await withBusy(btn, "Adding…", async () => {
      const data = await api(`/api/menus/${slug}/items`, { method: "POST", body });
      menu = data.menu;
      renderItems();
      form.reset();
      form.querySelector('input[name="category"]').value = "Snacks";
      form.querySelector('input[name="name"]').focus();
      toast("Added " + data.item.name, "ok");
    });
  });
}

function fileToDataUrl(file, maxSide) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(new Error("Could not read this photo. Try a JPG or PNG photo."));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not open this photo. Try a JPG or PNG photo."));
    };
    img.src = url;
  });
}

/* ---------- Start ---------- */

async function boot() {
  if (!pin) {
    renderGate("");
    return;
  }
  try {
    const data = await api(`/api/menus/${slug}/admin`);
    menu = data.menu;
    renderEditor();
  } catch (err) {
    if (err.status === 401) {
      sessionStorage.removeItem(PIN_KEY);
      pin = "";
      renderGate("Wrong PIN. Try again.");
    } else if (err.status === 404) {
      renderGate("This menu was not found. Check the link.");
    } else {
      renderGate("Could not load the menu. Refresh the page and try again.");
    }
  }
}

boot();
