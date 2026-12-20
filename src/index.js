import qrcode from "qrcode-generator";
export { MenuRoom } from "./menu-do.js";
import { adminPage, landingPage, menuPage, notFoundPage } from "./pages.js";
import {
  DEMO_SLUG,
  ensureDemo,
  getMenu,
  hashPin,
  newId,
  publicMenu,
  randomHex,
  saveMenu,
  slugify,
  verifyPin,
} from "./store.js";
import { fallbackParse, parseImage, parseText } from "./ai.js";

const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });

const html = (body, status = 200) =>
  new Response(body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    },
  });

const SLUG_RE = /^[a-z0-9-]{1,40}$/;

function textField(value, max) {
  return String(value ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, max);
}

function parsePrice(value) {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(String(value).replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(n)) return null;
  return Math.max(0, Math.min(Math.round(n), 100000));
}

async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function editorMenu(menu) {
  return {
    slug: menu.slug,
    name: menu.name,
    nameBn: menu.nameBn || "",
    tagline: menu.tagline || "",
    items: menu.items,
    updatedAt: menu.updatedAt,
  };
}

function qrSvg(text) {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  return qr.createSvgTag({ cellSize: 6, margin: 4, scalable: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method.toUpperCase();

    try {
      if (method === "GET" && pathname === "/") {
        return html(landingPage());
      }

      if (method === "GET" && pathname.startsWith("/m/")) {
        const slug = decodeURIComponent(pathname.slice(3)).replace(/\/+$/, "");
        if (!SLUG_RE.test(slug)) return html(notFoundPage(), 404);
        const menu = slug === DEMO_SLUG ? await ensureDemo(env) : await getMenu(env, slug);
        if (!menu) return html(notFoundPage(), 404);
        return html(menuPage(menu));
      }

      if (method === "GET" && pathname.startsWith("/admin/")) {
        const slug = decodeURIComponent(pathname.slice(7)).replace(/\/+$/, "");
        if (!SLUG_RE.test(slug)) return html(notFoundPage(), 404);
        if (slug === DEMO_SLUG) await ensureDemo(env);
        return html(adminPage(slug));
      }

      if (method === "GET" && pathname.startsWith("/qr/")) {
        const raw = decodeURIComponent(pathname.slice(4)).replace(/\.svg$/, "").replace(/\/+$/, "");
        if (!SLUG_RE.test(raw)) return new Response("Not found", { status: 404 });
        const menu = raw === DEMO_SLUG ? await ensureDemo(env) : await getMenu(env, raw);
        if (!menu) return new Response("Not found", { status: 404 });
        const svg = qrSvg(`${url.origin}/m/${raw}`);
        return new Response(svg, {
          headers: {
            "content-type": "image/svg+xml; charset=utf-8",
            "cache-control": "public, max-age=300",
          },
        });
      }

      if (pathname.startsWith("/api/")) {
        return await handleApi(request, env, url);
      }

      return new Response("Not found", { status: 404 });
    } catch (err) {
      console.error("worker-error", err && err.stack ? err.stack : String(err));
      if (pathname.startsWith("/api/")) {
        return json({ ok: false, error: "Something went wrong on the server. Please try again." }, 500);
      }
      return new Response("Something went wrong. Please refresh.", { status: 500 });
    }
  },
};

async function handleApi(request, env, url) {
  const parts = url.pathname.split("/").filter(Boolean);
  const method = request.method.toUpperCase();
  if (parts[0] !== "api" || parts[1] !== "menus") {
    return json({ ok: false, error: "Not found" }, 404);
  }

  if (parts.length === 2 && method === "POST") {
    return createMenu(request, env);
  }

  const slug = parts[2];
  if (!slug || !SLUG_RE.test(slug)) {
    return json({ ok: false, error: "Menu not found" }, 404);
  }
  const menu = slug === DEMO_SLUG ? await ensureDemo(env) : await getMenu(env, slug);
  if (!menu) return json({ ok: false, error: "Menu not found" }, 404);

  if (parts.length === 3 && method === "GET") {
    return json({ ok: true, menu: publicMenu(menu) });
  }

  // Everything below changes the menu or shows the editor. It needs the PIN.
  const pin = request.headers.get("x-admin-pin") || "";
  if (!(await verifyPin(menu, pin))) {
    return json({ ok: false, error: "Wrong PIN" }, 401);
  }

  if (parts.length === 4 && parts[3] === "admin" && method === "GET") {
    return json({ ok: true, menu: editorMenu(menu) });
  }
  if (parts.length === 4 && parts[3] === "ai-parse" && method === "POST") {
    return aiParse(request, env, menu);
  }
  if (parts.length === 4 && parts[3] === "items" && method === "POST") {
    return addItem(request, env, menu);
  }
  if (parts.length === 5 && parts[3] === "items" && method === "PUT") {
    return updateItem(request, env, menu, parts[4]);
  }
  if (parts.length === 5 && parts[3] === "items" && method === "DELETE") {
    return deleteItem(env, menu, parts[4]);
  }
  return json({ ok: false, error: "Not found" }, 404);
}

async function createMenu(request, env) {
  const body = await readJson(request);
  if (!body) return json({ ok: false, error: "Bad request." }, 400);
  const name = textField(body.name, 50);
  const nameBn = textField(body.nameBn, 60);
  const tagline = textField(body.tagline, 80);
  const pin = String(body.pin ?? "").trim();
  if (name.length < 2) {
    return json({ ok: false, error: "Please enter a stall or shop name." }, 400);
  }
  if (!/^[0-9]{4}$/.test(pin)) {
    return json({ ok: false, error: "PIN must be exactly 4 digits." }, 400);
  }

  const base = slugify(name);
  let slug = base;
  for (let i = 0; i < 6; i++) {
    if (slug !== DEMO_SLUG && !(await getMenu(env, slug))) break;
    slug = `${base.slice(0, 28)}-${randomHex(2)}`;
  }

  const rough = String(body.roughList ?? "").slice(0, 4000);
  let items = [];
  if (rough.trim().length >= 2) {
    try {
      const parsed = await parseText(env, rough);
      items = parsed.items;
    } catch {
      items = fallbackParse(rough);
    }
  }

  const salt = randomHex(8);
  const menu = {
    slug,
    name,
    nameBn,
    tagline,
    salt,
    pinHash: await hashPin(pin, salt),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    items: items.map((it) => ({
      id: newId(),
      name: it.name,
      nameBn: it.nameBn || "",
      price: it.price,
      category: it.category || "Menu",
      soldOut: false,
    })),
  };
  await saveMenu(env, menu);
  return json({
    ok: true,
    slug,
    adminUrl: `/admin/${slug}`,
    publicUrl: `/m/${slug}`,
    itemsAdded: menu.items.length,
  });
}

async function aiParse(request, env, menu) {
  const body = await readJson(request);
  if (!body) return json({ ok: false, error: "Bad request." }, 400);

  let parsed = null;
  let notice = "";
  const image = typeof body.image === "string" ? body.image : "";
  const text = typeof body.text === "string" ? body.text.slice(0, 4000) : "";

  if (image) {
    if (!/^data:image\/(jpeg|jpg|png|webp|gif);base64,/.test(image)) {
      return json({ ok: false, error: "Please upload a JPG, PNG or WebP photo." }, 400);
    }
    if (image.length > 6_000_000) {
      return json({ ok: false, error: "Photo is too large. Try a smaller photo." }, 400);
    }
    try {
      parsed = await parseImage(env, image);
    } catch {
      return json(
        {
          ok: false,
          error:
            "Could not read the photo. Try a clearer, closer photo of the price board, or type the list instead.",
        },
        502
      );
    }
  } else if (text.trim().length >= 2) {
    try {
      parsed = await parseText(env, text);
    } catch {
      const fb = fallbackParse(text);
      if (fb.length) {
        parsed = { items: fb, model: "fallback" };
        notice = "AI was busy, so a simple parser was used. Please check the prices.";
      }
    }
    if (!parsed) {
      return json(
        { ok: false, error: "AI could not read that list. Try one item per line, like: chola kulcha 40" },
        502
      );
    }
  } else {
    return json({ ok: false, error: "Paste a rough list or upload a photo first." }, 400);
  }

  const existing = new Set((menu.items || []).map((i) => i.name.toLowerCase()));
  const fresh = parsed.items
    .filter((i) => !existing.has(i.name.toLowerCase()))
    .map((i) => ({
      id: newId(),
      name: i.name,
      nameBn: i.nameBn || "",
      price: i.price,
      category: i.category || "Menu",
      soldOut: false,
    }));
  if (!fresh.length) {
    return json({ ok: false, error: "Those items are already on your menu." }, 409);
  }
  menu.items = menu.items || [];
  menu.items.push(...fresh);
  await saveMenu(env, menu);
  return json({
    ok: true,
    added: fresh.length,
    items: fresh,
    model: parsed.model,
    notice,
    menu: editorMenu(menu),
  });
}

async function addItem(request, env, menu) {
  const body = (await readJson(request)) || {};
  const name = textField(body.name, 60);
  if (!name) return json({ ok: false, error: "Item name is required." }, 400);
  const item = {
    id: newId(),
    name,
    nameBn: textField(body.nameBn, 60),
    price: parsePrice(body.price),
    category: textField(body.category, 24) || "Menu",
    soldOut: Boolean(body.soldOut),
  };
  menu.items = menu.items || [];
  menu.items.push(item);
  await saveMenu(env, menu);
  return json({ ok: true, item, menu: editorMenu(menu) });
}

async function updateItem(request, env, menu, id) {
  const item = (menu.items || []).find((i) => i.id === id);
  if (!item) return json({ ok: false, error: "Item not found." }, 404);
  const body = await readJson(request);
  if (!body) return json({ ok: false, error: "Bad request." }, 400);
  if (body.name !== undefined) {
    const name = textField(body.name, 60);
    if (!name) return json({ ok: false, error: "Item name cannot be empty." }, 400);
    item.name = name;
  }
  if (body.nameBn !== undefined) item.nameBn = textField(body.nameBn, 60);
  if (body.price !== undefined) item.price = parsePrice(body.price);
  if (body.category !== undefined) item.category = textField(body.category, 24) || "Menu";
  if (body.soldOut !== undefined) item.soldOut = Boolean(body.soldOut);
  await saveMenu(env, menu);
  return json({ ok: true, item, menu: editorMenu(menu) });
}

async function deleteItem(env, menu, id) {
  const before = (menu.items || []).length;
  menu.items = (menu.items || []).filter((i) => i.id !== id);
  if (menu.items.length === before) {
    return json({ ok: false, error: "Item not found." }, 404);
  }
  await saveMenu(env, menu);
  return json({ ok: true, menu: editorMenu(menu) });
}
