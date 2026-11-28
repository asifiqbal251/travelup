// Deterministic packing-list generation.

const CATEGORY_ORDER = [
  "Documents and money",
  "Clothing",
  "Footwear",
  "Toiletries and health",
  "Electronics",
  "Activity-specific equipment",
  "Destination-specific items",
  "Optional items"
];

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/**
 * @param {Object} dest        The destination record.
 * @param {Object} prefs       The traveller's questionnaire answers.
 * @param {Object} [options]
 * @param {string|null} [options.actualClimate]
 *   The destination's OWN climate for the travel month, as
 *   `monthClimateLabel()` in scoring.js derives it. Supplied by the caller so
 *   this module stays dependency-free and the rule has one home. When it is
 *   given it decides the climate items; `prefs.climate` is used only as the
 *   fallback for a destination with no month-resolved climate data.
 */
export function generatePackingList(dest, prefs, options = {}) {
  const buckets = {};
  CATEGORY_ORDER.forEach((c) => (buckets[c] = []));
  // One item, once — whatever its category or its capitalisation. The old
  // check was per-category and case-sensitive, so a destination's own
  // seasonal_packing row could repeat a base item: the Paris list carried
  // "Comfortable walking shoes" under Footwear and "comfortable walking
  // shoes" under Destination-specific items. First category to claim an
  // item keeps it, and the base categories are added before the
  // destination-specific ones.
  const seen = new Set();
  const add = (cat, label) => {
    if (!label) return;
    const key = String(label).trim().toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    if (!buckets[cat]) buckets[cat] = [];
    buckets[cat].push(label);
  };

  // Base — universal core
  add("Documents and money", "Passport — verify destination validity requirements");
  add("Documents and money", "Travel insurance documents");
  add("Documents and money", "Credit and debit cards");
  add("Documents and money", "Some local currency");
  add("Documents and money", "Emergency cash (separate)");
  add("Documents and money", "Photocopy or photo of passport");
  add("Documents and money", "Return ticket copy");
  add("Clothing", "Underwear (enough for trip + 2)");
  add("Clothing", "Socks");
  add("Clothing", "T-shirts / tops");
  add("Clothing", "Long-sleeve shirt");
  add("Clothing", "Trousers or jeans");
  add("Clothing", "Light jumper or hoodie");
  add("Clothing", "Sleepwear");
  add("Clothing", "Rain jacket or light shell");
  add("Footwear", "Comfortable walking shoes");
  add("Footwear", "Sandals or flip-flops");
  add("Toiletries and health", "Toothbrush and toothpaste");
  add("Toiletries and health", "Deodorant");
  add("Toiletries and health", "Shampoo and soap");
  add("Toiletries and health", "Sunscreen");
  add("Toiletries and health", "Basic first-aid kit");
  add("Toiletries and health", "Personal medications");
  add("Toiletries and health", "Hand sanitiser");
  add("Electronics", "Phone and charger");
  add("Electronics", "Power adapter / converter");
  add("Electronics", "Power bank");
  add("Electronics", "Headphones");
  add("Optional items", "Reusable water bottle");
  add("Optional items", "Daypack or small backpack");
  add("Optional items", "Sunglasses");
  add("Optional items", "Notebook and pen");
  add("Optional items", "Snacks for travel");

  // Climate. prefs.climate is an array of selected climates (possibly more
  // than one, see docs/wherenova-climate-stage1-brief.md) -- independent
  // `if`s rather than `else if` so a traveller who picked both ends (e.g.
  // Warm + Cold or snowy) gets packing items for both, not just the first
  // match. A single selection packs exactly as before.
  //
  // What the destination IS in the travel month decides what to pack, not what
  // the traveller asked for. The results page can honestly show a destination
  // that did not match a stated climate preference — the climate-mismatch
  // banner says so in those words — and the packing list still packed for the
  // preference: a December Costa Rica trip, from a "Cold or snowy" search that
  // matched nothing, listed an insulated winter coat, thermal base layers,
  // gloves and a warm hat for a warm tropical destination. `actualClimate`
  // comes from the same month-resolved derivation the score uses, so the list
  // and the score can no longer disagree.
  const statedClimates = Array.isArray(prefs.climate) ? prefs.climate : [];
  const climates = options.actualClimate ? [options.actualClimate] : statedClimates;
  if (climates.includes("Warm")) {
    add("Clothing", "Light breathable clothing");
    add("Clothing", "Sun hat");
    add("Toiletries and health", "Insect repellent");
  }
  if (climates.includes("Mild")) {
    add("Clothing", "Layers for cool evenings");
  }
  if (climates.includes("Cool")) {
    add("Clothing", "Warm jacket");
    add("Clothing", "Scarf");
  }
  if (climates.includes("Cold or snowy")) {
    add("Clothing", "Insulated winter coat");
    add("Clothing", "Thermal base layers");
    add("Clothing", "Gloves");
    add("Clothing", "Warm hat");
  }

  // Interests / activities
  const interests = prefs.interests || [];
  if (interests.includes("Hiking")) {
    add("Footwear", "Hiking boots");
    add("Activity-specific equipment", "Moisture-wicking hiking clothes");
    add("Activity-specific equipment", "Trekking poles (optional)");
  }
  if (interests.includes("Beaches")) {
    add("Clothing", "Swimwear");
    add("Activity-specific equipment", "Quick-dry beach towel");
    add("Toiletries and health", "Reef-safe sunscreen");
  }
  if (interests.includes("Wildlife")) {
    add("Activity-specific equipment", "Binoculars (optional)");
    add("Clothing", "Neutral-coloured clothing");
  }
  if (interests.includes("Photography")) {
    add("Activity-specific equipment", "Camera and lenses");
    add("Activity-specific equipment", "Extra batteries and memory cards");
    add("Activity-specific equipment", "Tripod (optional)");
  }
  if (interests.includes("Adventure")) {
    add("Clothing", "Quick-dry clothing");
  }

  // Dietary
  const diet = prefs.dietary;
  if (diet === "Vegetarian" || diet === "Vegan" || diet === "Gluten-free") {
    add("Optional items", `${diet} snacks for limited options`);
  }
  if (diet === "Halal") {
    add("Optional items", "Halal snack backup for remote areas");
  }

  // Trip length
  const days = prefs.travelDays || 7;
  if (days >= 10) {
    add("Optional items", "Laundry bag");
    add("Optional items", "Travel detergent");
  }

  // Destination-specific
  (dest.seasonal_packing || []).forEach((item) => add("Destination-specific items", item));

  // Assemble with stable ids
  return CATEGORY_ORDER.map((category) => {
    const labels = buckets[category] || [];
    return {
      category,
      items: labels.map((label, idx) => ({
        id: `${slug(category)}-${idx}`,
        label,
        custom: false
      }))
    };
  }).filter((g) => g.items.length > 0);
}