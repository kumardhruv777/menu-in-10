const enc = new TextEncoder();

export const DEMO_SLUG = "demo";
export const DEMO_PIN = "1234";

export function slugify(text) {
  const base = String(text || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return base || "shop";
}

export function randomHex(bytes = 8) {
  const arr = crypto.getRandomValues(new Uint8Array(bytes));
  return [...arr].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function newId() {
  return randomHex(4);
}

export async function hashPin(pin, salt) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    enc.encode(`${salt}:${pin}`)
  );
  return [...new Uint8Array(buf)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function verifyPin(menu, pin) {
  if (!menu || !/^[0-9]{4}$/.test(String(pin || ""))) return false;
  const got = await hashPin(String(pin), menu.salt);
  return got === menu.pinHash;
}

async function menuStub(env, slug) {
  return env.MENU_DO.get(env.MENU_DO.idFromName(slug));
}

export async function getMenu(env, slug) {
  const res = await (await menuStub(env, slug)).fetch("https://menu-store/", {
    method: "GET",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("menu-store-read-failed");
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export async function saveMenu(env, menu) {
  menu.updatedAt = new Date().toISOString();
  const res = await (await menuStub(env, menu.slug)).fetch("https://menu-store/", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(menu),
  });
  if (!res.ok) throw new Error("menu-store-write-failed");
  return menu;
}

export function publicMenu(menu) {
  return {
    slug: menu.slug,
    name: menu.name,
    nameBn: menu.nameBn || "",
    tagline: menu.tagline || "",
    items: menu.items,
    updatedAt: menu.updatedAt,
  };
}

const DEMO_ITEMS = [
  // Chola & Chaat
  { name: "Chola Kulcha (2 pcs)", nameBn: "ছোলা কুলচা (২ পিস)", price: 40, category: "Chola & Chaat" },
  { name: "Chola Bhature", nameBn: "ছোলা ভাটুরে", price: 60, category: "Chola & Chaat" },
  { name: "Ghugni", nameBn: "ঘুগনি", price: 20, category: "Chola & Chaat" },
  // South Indian
  { name: "Vada (2 pcs)", nameBn: "বড়া (২ পিস)", price: 20, category: "South Indian" },
  { name: "Idli (2 pcs)", nameBn: "ইডলি (২ পিস)", price: 25, category: "South Indian" },
  { name: "Sambar Vada", nameBn: "সাম্বার বড়া", price: 35, category: "South Indian" },
  { name: "Masala Dosa", nameBn: "মসলা দোসা", price: 50, category: "South Indian" },
  // Snacks
  { name: "Aloo Chop (2 pcs)", nameBn: "আলুর চপ (২ পিস)", price: 15, category: "Snacks" },
  { name: "Singara", nameBn: "সিঙাড়া", price: 10, category: "Snacks" },
  { name: "Bun Maska", nameBn: "বান মাস্কা", price: 20, category: "Snacks" },
  { name: "Egg Toast", nameBn: "ডিম টোস্ট", price: 25, category: "Snacks", soldOut: true },
  // Tea & Drinks
  { name: "Chai (small)", nameBn: "চা (ছোট)", price: 8, category: "Tea & Drinks" },
  { name: "Chai (large)", nameBn: "চা (বড়)", price: 12, category: "Tea & Drinks" },
  { name: "Coffee", nameBn: "কফি", price: 15, category: "Tea & Drinks" },
  { name: "Lassi", nameBn: "লস্যি", price: 25, category: "Tea & Drinks" },
  { name: "Cold Drink", nameBn: "ঠান্ডা পানীয়", price: 20, category: "Tea & Drinks" },
  { name: "Water Bottle", nameBn: "জলের বোতল", price: 10, category: "Tea & Drinks" },
];

export async function ensureDemo(env) {
  let menu = await getMenu(env, DEMO_SLUG);
  if (menu) return menu;
  const salt = randomHex(8);
  menu = {
    slug: DEMO_SLUG,
    name: "Raju Chola Kulcha & Idli Stall",
    nameBn: "রাজু ছোলা কুলচা ও ইডলি স্টল",
    tagline: "TIU Gate, Salt Lake · 8 AM to 8 PM",
    salt,
    pinHash: await hashPin(DEMO_PIN, salt),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    items: DEMO_ITEMS.map((it) => ({
      id: newId(),
      name: it.name,
      nameBn: it.nameBn,
      price: it.price,
      category: it.category,
      soldOut: Boolean(it.soldOut),
    })),
  };
  return saveMenu(env, menu);
}
