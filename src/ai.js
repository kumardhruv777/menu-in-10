export const TEXT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
export const VISION_MODELS = [
  "@cf/meta/llama-3.2-11b-vision-instruct",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
];

const BENGALI_NOTE = `Always fill nameBn with the correct standard Bengali spelling in Bengali script (Unicode), even when the input has spelling mistakes or messy handwriting. Use common Bengali spellings.
Examples: Luchi and Alur Dom -> লুচি ও আলুর ডম, Aloo Paratha -> আলু পরোটা, Dahi Vada -> দই বড়া, Papri Chaat -> পাপড়ি চাট, Chola Kulcha -> ছোলা কুলচা, Vada -> বড়া, Idli -> ইডলি, Dosa -> দোসা, Chai -> চা, Coffee -> কফি, Lassi -> লস্যি, Egg Roll -> এগ রোল, Ghugni -> ঘুগনি, Singara -> সিঙাড়া, Water Bottle -> জলের বোতল.
Do not leave nameBn empty for food or drink items.`;

const NAME_RULES = `Use natural English dish names, not rough transliteration. Bengali "ও" means "and". Examples: "Luchi o Alur Dom" or "লুচি ও আলুর ডম" -> English "Luchi and Alur Dom", Bengali "লুচি ও আলুর ডম". "Alu Parota" or "আলু পরোটা" -> English "Aloo Paratha", Bengali "আলু পরোটা". "Dahie Vada" -> "Dahi Vada", Bengali "দই বড়া". "Papri Chaat" stays "Papri Chaat", Bengali "পাপড়ি চাট".`;

const RULES = `You turn a rough price list from a small street food stall or shop in Kolkata into a clean, bilingual menu.
Return ONLY a JSON array. No text before or after the array. Each item is an object:
{"name": "short English menu name", "nameBn": "correct Bengali name", "price": number or null, "category": "short group name"}
Rules:
- price is a number in Indian rupees. If no price is given, use null.
- Fix spelling. Split "chai 8 coffee 15" into separate items.
- If the list is in Bengali, fully translate each item to a natural English menu name, and put the corrected standard Bengali spelling in nameBn. Example: "লুচি ও আলুর ডম 30" -> {"name":"Luchi and Alur Dom","nameBn":"লুচি ও আলুর ডম","price":30,"category":"Snacks"}.
- ${NAME_RULES}
- Use 2 to 5 short categories such as "Chola & Chaat", "South Indian", "Snacks", "Tea & Drinks".
- Keep names short (max 6 words). Keep every item. Maximum 40 items.
- ${BENGALI_NOTE}`;

const VISION_RULES = `You read a photo of a street food stall's price list or menu board. The board may be handwritten or printed, in English or in Bengali.
Return ONLY a JSON array. No text before or after. Each item: {"name": "English menu name", "nameBn": "Bengali name", "price": number or null}
Rules:
- Include every menu item you can read, including every Bengali line. Do not invent items that are not in the photo.
- price is a number in Indian rupees. If the price is missing or unreadable, use null.
- If the board is in Bengali, read the Bengali carefully. Put the Bengali text in nameBn and a simple English translation in name. Examples: "লুচি ও আলুর ডম 30" -> {"name":"Luchi and Alur Dom","nameBn":"লুচি ও আলুর ডম","price":30}; "আলু পরোটা 40" -> {"name":"Aloo Paratha","nameBn":"আলু পরোটা","price":40}.
- If the board is in English, put the English name in name and leave nameBn empty.
- Maximum 40 items.`;

const ENRICH_RULES = `You tidy and correct a bilingual menu item list for a small street food stall in Kolkata.
Return ONLY a JSON array. No text before or after. Each item: {"name": "correct English menu name", "nameBn": "correct Bengali name", "price": same price, "category": "short group name"}
Rules:
- Keep every item and its price exactly the same. Do not add or remove items.
- Correct and improve the English name to a natural English menu name. Do not keep a rough transliteration. "Luchi o Alur Dom" -> "Luchi and Alur Dom". "Alu Parota" -> "Aloo Paratha". "Dahie Vada" -> "Dahi Vada".
- Correct nameBn to standard Bengali spelling, even if the input Bengali has handwriting or OCR errors. If nameBn is empty, fill it from the English name. If name is rough Bengali text, translate it to natural English in name and correct the Bengali in nameBn.
- Use both names together to choose the correct dish. "লুচি ও আলুর ডম" with "Luchi o Alur Dom" -> name "Luchi and Alur Dom", nameBn "লুচি ও আলুর ডম". "আলু পরোটা" with "Alu Parota" -> name "Aloo Paratha", nameBn "আলু পরোটা".
- ${NAME_RULES}
- Use 2 to 5 short categories such as "Chola & Chaat", "South Indian", "Snacks", "Tea & Drinks".
- ${BENGALI_NOTE}`;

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
      .normalize("NFC")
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
      .normalize("NFC")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 60);
    const category =
      String(it.category ?? "")
        .normalize("NFC")
        .trim()
        .replace(/\s+/g, " ")
        .slice(0, 24) || "Menu";
    out.push({ name, nameBn, price, category });
  }
  return out;
}

function outputText(res) {
  if (typeof res?.response === "string") return res.response;
  if (res?.choices?.[0]?.message?.content) return res.choices[0].message.content;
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

async function enrichItems(env, items) {
  try {
    const slim = items.map((i) => ({
      name: i.name,
      nameBn: i.nameBn || "",
      price: i.price,
      category: i.category || "Menu",
    }));
    const res = await env.AI.run(TEXT_MODEL, {
      messages: [
        { role: "system", content: ENRICH_RULES },
        { role: "user", content: JSON.stringify(slim) + "\n\nReturn the JSON array only." },
      ],
      temperature: 0.1,
      max_tokens: 2500,
    });
    const enriched = cleanItems(extractJsonArray(outputText(res)));
    if (!enriched.length) return items;
    const sameLength = enriched.length === items.length;
    const byName = new Map();
    const byBn = new Map();
    for (const e of enriched) {
      byName.set(e.name.toLowerCase(), e);
      if (e.nameBn) byBn.set(e.nameBn, e);
    }
    return items.map((it, idx) => {
      const e =
        byName.get(it.name.toLowerCase()) ||
        (it.nameBn ? byBn.get(it.nameBn) : null) ||
        (sameLength ? enriched[idx] : null);
      if (!e) return it;
      return {
        name: e.name || it.name,
        price: it.price ?? e.price,
        nameBn: e.nameBn || it.nameBn || "",
        category:
          e.category && e.category !== "Menu"
            ? e.category
            : it.category && it.category !== "Menu"
              ? it.category
              : "Menu",
      };
    });
  } catch {
    return items;
  }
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
              { type: "text", text: VISION_RULES },
              { type: "image_url", image_url: { url: dataUrl } },
            ],
          },
        ],
        temperature: 0.1,
        max_tokens: 2000,
      });
      const items = cleanItems(extractJsonArray(outputText(res)));
      if (items.length) {
        const enriched = await enrichItems(env, items);
        return { items: enriched, model };
      }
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
    const s = line
      .trim()
      .replace(/^[-*•]\s*/, "")
      .replace(/^\d+[.)]\s*/, "");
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
