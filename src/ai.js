export const TEXT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
export const VISION_MODELS = [
  "@cf/meta/llama-3.2-11b-vision-instruct",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
];

const RULES = `You turn a rough price list from a small street food stall or shop in Kolkata into a clean menu.
Return ONLY a JSON array. No text before or after the array. Each item is an object:
{"name": "short English name", "nameBn": "Bengali name if you are confident, else empty string", "price": number or null, "category": "short group name"}
Rules:
- price is a number in Indian rupees. If no price is given, use null.
- Fix spelling. Split "chai 8 coffee 15" into separate items.
- Use 2 to 5 short categories such as "Chola & Chaat", "South Indian", "Snacks", "Tea & Drinks".
- Keep names short (max 6 words). Keep every item. Maximum 40 items.`;

function extractJsonArray(text) {
  if (!text) return null;
  const cleaned = String(text).replace(/```json/gi, "```");
  const fence = cleaned.match(/```([\s\S]*?)```/);
  const body = fence ? fence[1] : cleaned;
  const start = body.indexOf("[");
  const end = body.lastIndexOf("]");
  if (start === -1 || end <= start) return null;
  try {
    const value = JSON.parse(body.slice(start, end + 1));
    return Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

export function cleanItems(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const it of raw.slice(0, 60)) {
    if (!it || typeof it !== "object") continue;
    const name = String(it.name ?? "")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 60);
    if (!name) continue;
    let price = null;
    const p = it.price;
    if (typeof p === "number" && Number.isFinite(p)) {
      price = Math.round(p);
    } else if (typeof p === "string") {
      const m = p.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
      if (m) price = Math.round(Number(m[0]));
    }
    if (price !== null) price = Math.max(0, Math.min(price, 100000));
    const nameBn = String(it.nameBn ?? it.name_bn ?? "")
      .trim()
      .slice(0, 60);
    const category = String(it.category ?? "").trim().slice(0, 24) || "Menu";
    out.push({ name, nameBn, price, category });
  }
  return out;
}

function outputText(res) {
  if (typeof res?.response === "string") return res.response;
  return JSON.stringify(res?.response ?? res ?? "");
}

export async function parseText(env, text) {
  const res = await env.AI.run(TEXT_MODEL, {
    messages: [
      { role: "system", content: RULES },
      {
        role: "user",
        content: `Rough price list:\n${text}\n\nReturn the JSON array only.`,
      },
    ],
    temperature: 0.2,
    max_tokens: 3000,
  });
  const items = cleanItems(extractJsonArray(outputText(res)));
  if (!items.length) throw new Error("empty-ai");
  return { items, model: TEXT_MODEL };
}

export async function parseImage(env, dataUrl) {
  let lastErr = null;
  for (const model of VISION_MODELS) {
    try {
      const res = await env.AI.run(model, {
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `${RULES}\n\nRead the menu or price list in this photo. Return the JSON array only.`,
              },
              { type: "image_url", image_url: { url: dataUrl } },
            ],
          },
        ],
        temperature: 0.1,
        max_tokens: 3000,
      });
      const items = cleanItems(extractJsonArray(outputText(res)));
      if (items.length) return { items, model };
      lastErr = new Error("empty-ai");
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error("vision-failed");
}

// Simple fallback when the AI is busy: one item per line, price at the end.
export function fallbackParse(text) {
  const items = [];
  for (const line of String(text || "").split(/\r?\n/)) {
    let s = line.trim().replace(/^[-*•]\s*/, "").replace(/^\d+[.)]\s*/, "");
    if (!s) continue;
    const m = s.match(/^(.*?)[\s:–—-]*(?:₹|rs\.?|inr)?\s*(\d{1,5})\s*\/?-?\s*$/i);
    if (m && m[1].trim()) {
      items.push({
        name: m[1].trim().slice(0, 60),
        nameBn: "",
        price: Math.round(Number(m[2])),
        category: "Menu",
      });
    } else if (s.length <= 60) {
      items.push({ name: s, nameBn: "", price: null, category: "Menu" });
    }
    if (items.length >= 40) break;
  }
  return cleanItems(items);
}
