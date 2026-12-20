export const TEXT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
export const VISION_MODELS = [
  "@cf/meta/llama-3.2-11b-vision-instruct",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
];

/* Popular Kolkata street foods. The AI gets this list in its prompt, and the
   code also uses it after the AI reply to fix names, Bengali spelling and groups. */
const STREET_FOODS = [
  // Chola & Chaat
  { name: "Chola Kulcha", nameBn: "ছোলা কুলচা", category: "Chola & Chaat", aliases: ["chole kulcha", "chola kulcha", "ছোলা কুলচা"] },
  { name: "Chola Bhature", nameBn: "ছোলা ভাটুরে", category: "Chola & Chaat", aliases: ["chole bhature", "chole bature", "chola bhatura", "ছোলা ভাটুরে", "ছোলা ভাটুরা"] },
  { name: "Chola", nameBn: "ছোলা", category: "Chola & Chaat", aliases: ["chana", "chole", "ছোলা"] },
  { name: "Ghugni", nameBn: "ঘুগনি", category: "Chola & Chaat", aliases: ["ghugni", "ghugani", "ঘুগনি"] },
  { name: "Papri Chaat", nameBn: "পাপড়ি চাট", category: "Chola & Chaat", aliases: ["papdi chaat", "papri chat", "পাপড়ি চাট"] },
  { name: "Dahi Vada", nameBn: "দই বড়া", category: "Chola & Chaat", aliases: ["dahie vada", "dahi bada", "dahi bhalla", "dahi vada", "doi bora", "দই বড়া"] },
  { name: "Dahi Puri", nameBn: "দই পুরি", category: "Chola & Chaat", aliases: ["dahi puri", "doi puri", "দই পুরি"] },
  { name: "Pani Puri", nameBn: "পানিপুরি", category: "Chola & Chaat", aliases: ["pani puri", "puchka", "golgappa", "ফুচকা", "পানিপুরি"] },
  { name: "Bhel Puri", nameBn: "ভেলপুরি", category: "Chola & Chaat", aliases: ["bhel puri", "bhelpuri", "ভেলপুরি"] },
  { name: "Jhalmuri", nameBn: "ঝালমুড়ি", category: "Chola & Chaat", aliases: ["jhalmuri", "jhal muri", "ঝালমুড়ি"] },
  { name: "Aloo Chaat", nameBn: "আলু চাট", category: "Chola & Chaat", aliases: ["aloo chaat", "alu chat", "আলু চাট"] },
  { name: "Aloo Kabli", nameBn: "আলু কাবলি", category: "Chola & Chaat", aliases: ["aloo kabli", "alu kabli", "আলু কাবলি"] },
  { name: "Samosa Chaat", nameBn: "সমোসা চাট", category: "Chola & Chaat", aliases: ["samosa chaat", "samosa chat", "সমোসা চাট"] },
  // South Indian
  { name: "Vada", nameBn: "বড়া", category: "South Indian", aliases: ["vada", "vadai", "bora", "বড়া"] },
  { name: "Medu Vada", nameBn: "মেদু বড়া", category: "South Indian", aliases: ["medu vada", "medhu vada", "মেদু বড়া"] },
  { name: "Sambar Vada", nameBn: "সাম্বার বড়া", category: "South Indian", aliases: ["sambar vada", "sambhar vada", "sambar bada", "সাম্বার বড়া"] },
  { name: "Idli", nameBn: "ইডলি", category: "South Indian", aliases: ["idli", "idly", "ইডলি", "ইডলী"] },
  { name: "Masala Dosa", nameBn: "মসলা দোসা", category: "South Indian", aliases: ["masala dosa", "masala dose", "মসলা দোসা"] },
  { name: "Dosa", nameBn: "দোসা", category: "South Indian", aliases: ["plain dosa", "dosa", "dose", "দোসা"] },
  { name: "Uttapam", nameBn: "উত্তাপম", category: "South Indian", aliases: ["uttapam", "utthapam", "উত্তাপম"] },
  { name: "Upma", nameBn: "উপমা", category: "South Indian", aliases: ["upma", "upama", "উপমা"] },
  { name: "Pongal", nameBn: "পংগল", category: "South Indian", aliases: ["pongal", "khichdi pongal", "পংগল"] },
  { name: "Lemon Rice", nameBn: "লেবু ভাত", category: "South Indian", aliases: ["lemon rice", "chitranna", "লেবু ভাত"] },
  { name: "Curd Rice", nameBn: "দই ভাত", category: "South Indian", aliases: ["curd rice", "thayir sadam", "দই ভাত"] },
  // Snacks
  { name: "Luchi and Alur Dom", nameBn: "লুচি ও আলুর দম", category: "Snacks", aliases: ["luchi o alur dom", "luchi and alur dom", "luchi alur dom", "luchi alu dom", "luchi and aloo dom", "luchi o aloo dom", "লুচি ও আলুর দম"] },
  { name: "Luchi", nameBn: "লুচি", category: "Snacks", aliases: ["luchi", "loochi", "লুচি"] },
  { name: "Alur Dom", nameBn: "আলুর দম", category: "Snacks", aliases: ["alur dom", "alu dom", "aloo dom", "alur dum", "alu dum", "আলুর দম"] },
  { name: "Aloo Paratha", nameBn: "আলু পরোটা", category: "Snacks", aliases: ["aloo paratha", "alu paratha", "aloo parota", "alu parota", "alur paratha", "আলু পরোটা", "আলুর পরোটা"] },
  { name: "Egg Paratha", nameBn: "ডিম পরোটা", category: "Snacks", aliases: ["egg paratha", "anda paratha", "dim paratha", "ডিম পরোটা"] },
  { name: "Aloo Chop", nameBn: "আলুর চপ", category: "Snacks", aliases: ["aloo chop", "alu chop", "alur chop", "আলুর চপ"] },
  { name: "Egg Chop", nameBn: "ডিমের চপ", category: "Snacks", aliases: ["egg chop", "dim chop", "ডিমের চপ"] },
  { name: "Vegetable Chop", nameBn: "সবজির চপ", category: "Snacks", aliases: ["vegetable chop", "veg chop", "সবজির চপ"] },
  { name: "Singara", nameBn: "সিঙাড়া", category: "Snacks", aliases: ["singara", "singhara", "সিঙাড়া"] },
  { name: "Samosa", nameBn: "সমোসা", category: "Snacks", aliases: ["samosa", "shingara", "সমোসা"] },
  { name: "Kachori", nameBn: "কচুরি", category: "Snacks", aliases: ["kachori", "kacchori", "কচুরি"] },
  { name: "Bun Maska", nameBn: "বান মাস্কা", category: "Snacks", aliases: ["bun maska", "bun maska", "বান মাস্কা"] },
  { name: "Egg Toast", nameBn: "ডিম টোস্ট", category: "Snacks", aliases: ["egg toast", "dim toast", "ডিম টোস্ট"] },
  { name: "Bread Omelette", nameBn: "ব্রেড অমলেট", category: "Snacks", aliases: ["bread omelette", "bread omlet", "ব্রেড অমলেট"] },
  { name: "Omelette", nameBn: "অমলেট", category: "Snacks", aliases: ["omelette", "omlet", "অমলেট"] },
  { name: "Boiled Egg", nameBn: "সিদ্ধ ডিম", category: "Snacks", aliases: ["boiled egg", "siddha dim", "সিদ্ধ ডিম"] },
  { name: "Poha", nameBn: "পোহা", category: "Snacks", aliases: ["poha", "chire bhaja", "পোহা"] },
  { name: "Cutlet", nameBn: "কাটলেট", category: "Snacks", aliases: ["cutlet", "chicken cutlet", "fish cutlet", "কাটলেট"] },
  { name: "Fish Fry", nameBn: "ফিশ ফ্রাই", category: "Snacks", aliases: ["fish fry", "fish fry", "ফিশ ফ্রাই"] },
  // Rolls & Chinese
  { name: "Egg Roll", nameBn: "এগ রোল", category: "Rolls & Chinese", aliases: ["egg roll", "dim roll", "এগ রোল"] },
  { name: "Chicken Roll", nameBn: "চিকেন রোল", category: "Rolls & Chinese", aliases: ["chicken roll", "chicken egg roll", "চিকেন রোল"] },
  { name: "Chowmein", nameBn: "চাউমিন", category: "Rolls & Chinese", aliases: ["chowmein", "chowmin", "chow mein", "chinese", "চাউমিন"] },
  { name: "Egg Chowmein", nameBn: "ডিম চাউমিন", category: "Rolls & Chinese", aliases: ["egg chowmein", "egg chowmin", "dim chowmein", "ডিম চাউমিন"] },
  { name: "Momo", nameBn: "মোমো", category: "Rolls & Chinese", aliases: ["momo", "momos", "steam momo", "মোমো"] },
  // Tea & Drinks
  { name: "Chai", nameBn: "চা", category: "Tea & Drinks", aliases: ["chai", "tea", "cha", "চা"] },
  { name: "Coffee", nameBn: "কফি", category: "Tea & Drinks", aliases: ["coffee", "kofi", "কফি"] },
  { name: "Lassi", nameBn: "লস্যি", category: "Tea & Drinks", aliases: ["lassi", "lasi", "লস্যি"] },
  { name: "Sweet Lassi", nameBn: "মিষ্টি লস্যি", category: "Tea & Drinks", aliases: ["sweet lassi", "meethi lassi", "মিষ্টি লস্যি"] },
  { name: "Mango Lassi", nameBn: "ম্যাঙ্গো লস্যি", category: "Tea & Drinks", aliases: ["mango lassi", "আমের লস্যি", "ম্যাঙ্গো লস্যি"] },
  { name: "Buttermilk", nameBn: "ঘোল", category: "Tea & Drinks", aliases: ["buttermilk", "chaas", "ghol", "ঘোল"] },
  { name: "Cold Drink", nameBn: "ঠান্ডা পানীয়", category: "Tea & Drinks", aliases: ["cold drink", "soft drink", "thanda", "ঠান্ডা পানীয়"] },
  { name: "Water Bottle", nameBn: "জলের বোতল", category: "Tea & Drinks", aliases: ["water bottle", "water", "jal", "জলের বোতল"] },
];

const CATALOG_PROMPT = `Popular Kolkata street food reference. If an item matches one of these, use this exact English name, this exact Bengali spelling and this exact group:
${STREET_FOODS.map((f) => `- ${f.name} | ${f.nameBn} | ${f.category}`).join("\n")}
Use only these groups when they fit: "Chola & Chaat", "South Indian", "Snacks", "Tea & Drinks", and "Rolls & Chinese" (only if needed).`;

const GROUP_NOTE = `Group by what the dish really is:
- Chola & Chaat: Chola Kulcha, Chola Bhature, Ghugni, Papri Chaat, Dahi Vada, Pani Puri.
- South Indian: Idli, Vada, Sambar Vada, Dosa, Uttapam, Upma.
- Snacks: Luchi, Alur Dom, Luchi and Alur Dom, Aloo Paratha, Aloo Chop, Singara, Samosa, Egg Toast, Bun Maska.
- Rolls & Chinese: Egg Roll, Chicken Roll, Chowmein, Momo.
- Tea & Drinks: Chai, Coffee, Lassi, Cold Drink, Water Bottle.
Aloo Paratha is served as a snack at Kolkata stalls, so put it in "Snacks", never "South Indian".`;

const BENGALI_NOTE = `Always fill nameBn with the correct standard Bengali spelling in Bengali script (Unicode), even when the input has spelling mistakes or messy handwriting. Use the reference spellings above.
Important: "Alur Dom" is "আলুর দম" with দ (দন্ত্য দ), never "ডম". "Dahi Vada" is "দই বড়া", never "ডহি". "Luchi" is "লুচি". "Aloo Paratha" is "আলু পরোটা".
More examples: Papri Chaat -> পাপড়ি চাট, Chola Kulcha -> ছোলা কুলচা, Vada -> বড়া, Idli -> ইডলি, Dosa -> দোসা, Chai -> চা, Coffee -> কফি, Lassi -> লস্যি, Egg Roll -> এগ রোল, Ghugni -> ঘুগনি, Singara -> সিঙাড়া, Water Bottle -> জলের বোতল.
Do not leave nameBn empty for food or drink items.`;

const NAME_RULES = `Use natural English dish names, not rough transliteration. Bengali "ও" means "and". Examples: "Luchi o Alur Dom" or "লুচি ও আলুর ডম" -> English "Luchi and Alur Dom", Bengali "লুচি ও আলুর দম". "Alu Parota" or "আলু পরোটা" -> English "Aloo Paratha", Bengali "আলু পরোটা". "Dahie Vada" -> "Dahi Vada", Bengali "দই বড়া". "Papri Chaat" stays "Papri Chaat", Bengali "পাপড়ি চাট".`;

const RULES = `You turn a rough price list from a small street food stall or shop in Kolkata into a clean, bilingual menu.
Return ONLY a JSON array. No text before or after the array. Each item is an object:
{"name": "short English menu name", "nameBn": "correct Bengali name", "price": number or null, "category": "short group name"}
Rules:
- price is a number in Indian rupees. If no price is given, use null.
- Fix spelling. Split "chai 8 coffee 15" into separate items.
- If the list is in Bengali, fully translate each item to a natural English menu name, and put the corrected standard Bengali spelling in nameBn. Example: "লুচি ও আলুর ডম 30" -> {"name":"Luchi and Alur Dom","nameBn":"লুচি ও আলুর দম","price":30,"category":"Snacks"}.
- ${NAME_RULES}
- ${GROUP_NOTE}
- Keep names short (max 6 words). Keep every item. Maximum 40 items.
- ${BENGALI_NOTE}
- ${CATALOG_PROMPT}`;

/* Photo pipeline, step 1: copy only the lines visible in the photo. No dish
examples and no reference menu here, so the model has nothing to copy from. */
const PHOTO_READ_RULES = `You copy text from one photo of a menu board or price list.
Return ONLY a JSON object: {"lines":[{"text":"text on the board","price":number or null}]}
Rules:
- One line object for each menu item you can actually see in the photo.
- Do not include a board title, stall name, date, address or section heading. Menu items only.
- Copy the text as it looks. Do not translate, correct, complete or guess.
- Put the price in rupees as a number. If the price is missing or unreadable, use null.
- If the photo is blurry or has no readable menu text, return {"lines":[]}.
- Never add a line that is not visible in the photo.
- No text before or after the JSON.`;

/* Photo pipeline, step 2: make each copied line clean and bilingual. The model
must return the same number of items in the same order, so it cannot add dishes. */
const PHOTO_CLEAN_RULES = `You tidy menu lines copied from one photo of a street food stall in Kolkata.
Input: a JSON array of lines: [{"text":"...","price":number or null}]
Return ONLY a JSON array with the same number of items in the same order. Each item: {"name":"English menu name","nameBn":"Bengali name","price":number or null,"category":"short group name"}
Rules:
- One output item per input line. Never add, remove, merge or repeat an item.
- Do not invent any dish that is not in the input. Every output item must come from its input line.
- Fix spelling and translate Bengali to a natural English menu name. Put the corrected standard Bengali spelling in nameBn. If the line is English, leave nameBn empty.
- If the input price is a number, keep the same price. If it is null, read the price from the text when it is there, else null.
- ${NAME_RULES}
- ${GROUP_NOTE}
- ${BENGALI_NOTE}
- Maximum 40 items.`;

const ENRICH_RULES = `You tidy and correct a bilingual menu item list for a small street food stall in Kolkata.
Return ONLY a JSON array. No text before or after. Each item: {"name": "correct English menu name", "nameBn": "correct Bengali name", "price": same price, "category": "short group name"}
Rules:
- Keep every item and its price exactly the same. Do not add or remove items.
- Correct and improve the English name to a natural English menu name. Do not keep a rough transliteration. "Luchi o Alur Dom" -> "Luchi and Alur Dom". "Alu Parota" -> "Aloo Paratha". "Dahie Vada" -> "Dahi Vada".
- Correct nameBn to standard Bengali spelling, even if the input Bengali has handwriting or OCR errors. If nameBn is empty, fill it from the English name. If name is rough Bengali text, translate it to natural English in name and correct the Bengali in nameBn.
- Use both names together to choose the correct dish. "লুচি ও আলুর ডম" with "Luchi o Alur Dom" -> name "Luchi and Alur Dom", nameBn "লুচি ও আলুর দম". "আলু পরোটা" with "Alu Parota" -> name "Aloo Paratha", nameBn "আলু পরোটা".
- ${NAME_RULES}
- ${GROUP_NOTE}
- ${BENGALI_NOTE}
- ${CATALOG_PROMPT}`;

const BN_FIXES = [
  [/ডম/g, "দম"],
  [/ডহি|দহি/g, "দই"],
  [/ভাটুরা/g, "ভাটুরে"],
  [/ইডলী/g, "ইডলি"],
];

function fixBengali(text) {
  let s = String(text ?? "").normalize("NFC").trim().replace(/\s+/g, " ");
  for (const [re, to] of BN_FIXES) s = s.replace(re, to);
  return s.slice(0, 60);
}

function keyOf(text) {
  return String(text ?? "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/\b(and|with|aur|o)\b/g, "")
    .replace(/ও/g, "")
    .replace(/[\s\p{P}\p{S}]+/gu, "");
}

const CATALOG_MAP = new Map();
for (const food of STREET_FOODS) {
  CATALOG_MAP.set(keyOf(food.name), food);
  for (const alias of food.aliases) {
    const k = keyOf(alias);
    if (k && !CATALOG_MAP.has(k)) CATALOG_MAP.set(k, food);
  }
}

function splitSuffix(text) {
  const s = String(text ?? "").trim();
  const m = s.match(/^(.*?)\s*([\(（][^\)）]*[\)）])\s*$/);
  if (m && m[1].trim()) return { base: m[1].trim(), suffix: " " + m[2].trim() };
  return { base: s, suffix: "" };
}

function matchFood(name, nameBn) {
  for (const value of [name, nameBn]) {
    const { base } = splitSuffix(value);
    const hit = CATALOG_MAP.get(keyOf(base));
    if (hit) return hit;
  }
  return null;
}

const CATEGORY_ALIASES = {
  "chola chaat": "Chola & Chaat",
  "chola and chaat": "Chola & Chaat",
  "chaat": "Chola & Chaat",
  "chat": "Chola & Chaat",
  "chola": "Chola & Chaat",
  "south indian": "South Indian",
  "south indian food": "South Indian",
  "idli dosa": "South Indian",
  "snacks": "Snacks",
  "snack": "Snacks",
  "snacks starters": "Snacks",
  "starters": "Snacks",
  "paratha": "Snacks",
  "parathas": "Snacks",
  "rolls chinese": "Rolls & Chinese",
  "rolls and chinese": "Rolls & Chinese",
  "chinese": "Rolls & Chinese",
  "rolls": "Rolls & Chinese",
  "tea drinks": "Tea & Drinks",
  "tea and drinks": "Tea & Drinks",
  "tea coffee": "Tea & Drinks",
  "beverages": "Tea & Drinks",
  "beverage": "Tea & Drinks",
  "drinks": "Tea & Drinks",
  "cold drinks": "Tea & Drinks",
  "hot drinks": "Tea & Drinks",
  "menu": "Menu",
  "other": "Menu",
  "others": "Menu",
  "misc": "Menu",
  "miscellaneous": "Menu",
};

function normalizeCategory(cat) {
  const raw = String(cat ?? "").normalize("NFC").trim().replace(/\s+/g, " ").slice(0, 24);
  const key = raw.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  if (CATEGORY_ALIASES[key]) return CATEGORY_ALIASES[key];
  if (/south|dosa|idli|uttapam/.test(key)) return "South Indian";
  if (/chaat|chat|chola|chole|golgappa|puchka|pani puri/.test(key)) return "Chola & Chaat";
  if (/drink|beverage|tea|coffee|lassi|juice/.test(key)) return "Tea & Drinks";
  if (/roll|chinese|momo|noodle|chow/.test(key)) return "Rolls & Chinese";
  if (/snack|paratha|breakfast|starter/.test(key)) return "Snacks";
  return raw || "Menu";
}

export function applyCatalog(items) {
  const out = [];
  const seen = new Set();
  for (const it of items) {
    const name = fixBengali(it.name);
    const nameBn = fixBengali(it.nameBn);
    const food = matchFood(name, nameBn);
    let next;
    if (food) {
      const en = splitSuffix(name);
      const bn = splitSuffix(nameBn);
      next = {
        ...it,
        name: food.name + en.suffix,
        nameBn: food.nameBn + bn.suffix,
        category: food.category,
      };
    } else {
      next = {
        ...it,
        name,
        nameBn,
        category: normalizeCategory(it.category),
      };
    }
    // A board may show the same dish in English and Bengali. Keep one copy.
    const seenKey = keyOf(next.name) + "|" + (next.price ?? "");
    if (seen.has(seenKey)) continue;
    seen.add(seenKey);
    out.push(next);
  }
  return out;
}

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
    const nameBn = fixBengali(it.nameBn ?? it.name_bn ?? "");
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
  const items = applyCatalog(cleanItems(extractJsonArray(outputText(res))));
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
    if (!enriched.length) return applyCatalog(items);
    const sameLength = enriched.length === items.length;
    const byName = new Map();
    const byBn = new Map();
    for (const e of enriched) {
      byName.set(e.name.toLowerCase(), e);
      if (e.nameBn) byBn.set(e.nameBn, e);
    }
    const merged = items.map((it, idx) => {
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
    return applyCatalog(merged);
  } catch {
    return applyCatalog(items);
  }
}

function extractJsonValue(text) {
  if (!text) return null;
  const cleaned = String(text).replace(/```(?:json)?/gi, "```");
  const fence = cleaned.match(/```([\s\S]*?)```/);
  const body = fence ? fence[1] : cleaned;
  for (const [open, close] of [["[", "]"], ["{", "}"]]) {
    const start = body.indexOf(open);
    const end = body.lastIndexOf(close);
    if (start === -1 || end <= start) continue;
    try {
      const value = JSON.parse(body.slice(start, end + 1));
      if (value && typeof value === "object") return value;
    } catch {
      // Try the next shape.
    }
  }
  return null;
}

function readPrice(value) {
  if (typeof value === "number" && Number.isFinite(value)) return Math.max(0, Math.min(Math.round(value), 100000));
  if (typeof value === "string") {
    const m = value.replace(/,/g, "").match(/\d+(?:\.\d+)?/);
    if (m) return Math.max(0, Math.min(Math.round(Number(m[0])), 100000));
  }
  return null;
}

function photoLines(res) {
  const value = extractJsonValue(outputText(res));
  const rows = Array.isArray(value) ? value : value && Array.isArray(value.lines) ? value.lines : null;
  if (!rows) return [];
  const out = [];
  for (const row of rows.slice(0, 40)) {
    if (typeof row === "string") {
      const text = row.normalize("NFC").trim().replace(/\s+/g, " ").slice(0, 80);
      if (text) out.push({ text, price: null });
      continue;
    }
    if (!row || typeof row !== "object") continue;
    const text = String(row.text ?? row.line ?? row.name ?? "")
      .normalize("NFC")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 80);
    if (!text) continue;
    out.push({ text, price: readPrice(row.price) });
  }
  return out;
}

const HEADER_RE = /\b(menu|price\s*list|rate\s*list|food\s*list|canteen|stall|restaurant|hotel|kitchen|morning|evening|breakfast|today'?s)\b/i;

function isHeaderLine(text, price) {
  if (price !== null && price !== undefined) return false;
  const t = String(text ?? "").trim();
  if (!t || !/^[A-Za-z\s&'.,-]+$/.test(t)) return false;
  return t.split(/\s+/).length <= 7 && HEADER_RE.test(t);
}

function photoFallback(lines) {
  return applyCatalog(
    cleanItems(
      lines.map((l) => ({
        name: l.text,
        nameBn: "",
        price: l.price,
        category: "Menu",
      }))
    )
  );
}

async function cleanPhotoLines(env, allLines) {
  const kept = allLines.filter((l) => !isHeaderLine(l.text, l.price));
  const lines = kept.length ? kept : allLines;
  // Fast path: if the code reference already knows every line, skip the second
  // AI call. applyCatalog() fixes the English name, Bengali name and group.
  if (lines.every((l) => matchFood(l.text.replace(/[\s:–—-]*(?:₹|rs\.?|inr)?\s*\d{1,5}\s*\/?-?\s*$/i, ""), ""))) {
    return photoFallback(lines);
  }
  try {
    const res = await env.AI.run(TEXT_MODEL, {
      messages: [
        { role: "system", content: PHOTO_CLEAN_RULES },
        {
          role: "user",
          content:
            JSON.stringify(lines.map((l) => ({ text: l.text, price: l.price }))) +
            "\n\nReturn the JSON array only. Same number of items in the same order.",
        },
      ],
      temperature: 0.1,
      max_tokens: 2500,
    });
    const cleaned = cleanItems(extractJsonArray(outputText(res)));
    // Only trust the tidy step when it kept every line and added nothing.
    if (cleaned.length === lines.length) {
      const merged = lines
        .map((line, i) => ({
          name: cleaned[i].name || line.text,
          nameBn: cleaned[i].nameBn || "",
          price: line.price !== null ? line.price : cleaned[i].price,
          category: cleaned[i].category || "Menu",
        }))
        .filter((it) => !isHeaderLine(it.name, it.price));
      return applyCatalog(merged);
    }
  } catch {
    // Use the copied lines as they are.
  }
  return photoFallback(lines);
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
              { type: "image_url", image_url: { url: dataUrl } },
              { type: "text", text: PHOTO_READ_RULES },
            ],
          },
        ],
        temperature: 0.05,
        max_tokens: 1200,
      });
      const lines = photoLines(res);
      if (lines.length) {
        const items = await cleanPhotoLines(env, lines);
        return { items, model };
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
  return applyCatalog(cleanItems(items));
}
