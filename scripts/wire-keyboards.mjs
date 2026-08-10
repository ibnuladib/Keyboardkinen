// Wire vendor URLs into data/keyboards.json.
//
// For each keyboard, look at vendor.name. If vendor.name matches one of the
// scraped vendors below, for each scraped product that matches the keyboard
// by normalized name, update VendorRef.url + price + scrapedAt, and add an
// entry if none exists.
import { readFileSync, writeFileSync } from "node:fs";

const VENDORS_SCRAPED = [
  { vendorNames: ["Tech Diversity"], siteHost: "techdiversitybd.com", src: ".firecrawl/tech-diversity-keyboards.json" },
  { vendorNames: ["EZ Gadgets", "Ez Gadgets", "GGez Gadgets", "EzGadgets"], siteHost: "ggezgadgets.com", src: ".firecrawl/ez-gadgets-keyboards.json" },
  { vendorNames: ["Blisstronics", "Blisstyle - Electronics", "Blisstyle Electronics"], siteHost: "theblisstronics.com", src: ".firecrawl/bliss-keyboards.json" },
  { vendorNames: ["Vibe Gaming"], siteHost: "vibegaming.com.bd", src: ".firecrawl/vibe-keyboards.json" },
];

const VENDORS_PATH = "data/vendors.json";
const VENDOR_URLS_PATH = "data/vendor-urls.json";

// Patch vendors.json: ensure every vendor in vendor-urls.json has a corresponding
// vendors.json entry (auto-add stub if the XLSX-derived list is missing it).
const vendors = JSON.parse(readFileSync(VENDORS_PATH, "utf8"));
const vendorUrls = JSON.parse(readFileSync(VENDOR_URLS_PATH, "utf8"));
const known = new Set(vendors.map((v) => v.slug));
for (const u of vendorUrls) {
  if (known.has(u.slug)) continue;
  vendors.push({
    slug: u.slug,
    name: u.name,
    address: null,
    contact: null,
    facebook: null,
    website: u.storefrontUrl,
    social: null,
    hasPhysicalStore: null,
    importsCustom: null,
    distributorBrand: null,
    remarks: u.notes || null,
  });
  known.add(u.slug);
}
writeFileSync(VENDORS_PATH, JSON.stringify(vendors, null, 2));

const KEYBOARDS_PATH = "data/keyboards.json";
const keyboards = JSON.parse(readFileSync(KEYBOARDS_PATH, "utf8"));

const norm = (s) =>
  (s || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

function slugify(s) {
  return norm(s).replace(/\s+/g, "-");
}

function tokensOf(s) {
  return new Set(norm(s).split(/\s+/).filter(Boolean));
}

function jaccard(a, b) {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / (a.size + b.size - inter);
}

// Fraction of keyboard tokens present in the product (subsequence-style).
function recall(a, b) {
  if (a.size === 0) return 0;
  let hit = 0;
  for (const t of a) if (b.has(t)) hit++;
  return hit / a.size;
}

const scrapedAt = new Date().toISOString();
const joined = VENDORS_SCRAPED.map((v) => {
  let products = [];
  try { products = JSON.parse(readFileSync(v.src, "utf8")); } catch {}
  // Build a name-to-product index.
  const bySlug = new Map();
  for (const p of products) {
    const s = slugify(p.name);
    if (!bySlug.has(s)) bySlug.set(s, p);
  }
  return { ...v, products, bySlug };
});

const stats = { matched: 0, skipped: 0, vendors: {} };

// Band thresholds in BDT.
const priceBand = (p) => {
  if (p === null || p === undefined) return null;
  if (p < 5000) return "budget";
  if (p < 12000) return "mid";
  return "premium";
};

for (const k of keyboards) {
  // Ensure shape fields exist.
  if (k.lastVerified === undefined) k.lastVerified = null;
  if (k.priceBand === undefined) k.priceBand = null;
  const kbTokens = tokensOf(k.name);
  let bestPrice = null; // lowest vendor price for this keyboard
  for (const v of k.vendors) {
    const scraped = joined.find((j) => j.vendorNames.some((n) => n.trim().toLowerCase() === (v.name || "").trim().toLowerCase()));
    if (!scraped) continue;
    stats.vendors[scraped.vendorNames[0]] = (stats.vendors[scraped.vendorNames[0]] || 0) + 1;

    // Try exact slug match first.
    let hit = scraped.bySlug.get(slugify(k.name));
    if (!hit) {
      // Step 1: candidates whose product tokens fully cover keyboard tokens.
      // Pick the SHORTEST one (most basic variant, not "+ MAX HE").
      const strictCands = scraped.products
        .map((p) => ({ p, pt: tokensOf(p.name) }))
        .filter(({ pt }) => {
          for (const t of kbTokens) if (!pt.has(t)) return false;
          return true;
        })
        .sort((a, b) => a.pt.size - b.pt.size);
      if (strictCands.length) {
        hit = strictCands[0].p;
      } else {
        // Step 2: fuzzy fallback — Jaccard + recall, accept recall >= 0.5 OR Jaccard >= 0.4.
        let best = null;
        let bestScore = 0;
        for (const p of scraped.products) {
          const pt = tokensOf(p.name);
          const j = jaccard(kbTokens, pt);
          const r = recall(kbTokens, pt);
          if (r < 0.5 && j < 0.4) continue;
          const score = j * 0.5 + r * 0.5;
          if (score > bestScore) {
            bestScore = score;
            best = p;
          }
        }
        hit = best;
      }
    }
    if (hit && hit.price !== null) {
      v.url = `https://${scraped.siteHost}${hit.url}`;
      v.price = hit.price;
      v.scrapedAt = scrapedAt;
      if (bestPrice === null || hit.price < bestPrice) bestPrice = hit.price;
      if (!k.imageUrl && hit.image) k.imageUrl = hit.image;
      stats.matched++;
    } else {
      stats.skipped++;
    }
  }
  if (bestPrice !== null) {
    k.priceBand = priceBand(bestPrice);
    k.lastVerified = scrapedAt;
  }
}

// Second pass: fill in imageUrl for any keyboard still missing one,
// using a fuzzy match across ALL scraped products (independent of vendor wiring).
const allProducts = joined.flatMap((j) => j.products);
for (const k of keyboards) {
  if (k.imageUrl) continue;
  // Reject obviously-bad seeds (Google thumbnail redirects, etc.).
  if (typeof k.imageUrl === "string" && /gstatic\.com|googleusercontent/.test(k.imageUrl)) {
    k.imageUrl = null;
  }
  if (k.imageUrl) continue;
  const kt = tokensOf(k.name);
  let best = null;
  let bestScore = 0;
  for (const p of allProducts) {
    if (!p.image) continue;
    const pt = tokensOf(p.name);
    const j = jaccard(kt, pt);
    const r = recall(kt, pt);
    const score = j * 0.5 + r * 0.5;
    if (score < 0.5) continue;
    if (score > bestScore) { bestScore = score; best = p; }
  }
  if (best) k.imageUrl = best.image;
}

writeFileSync(KEYBOARDS_PATH, JSON.stringify(keyboards, null, 2));
console.log(`wired ${stats.matched} vendor URLs, skipped ${stats.skipped}`);
console.log("vendor stats:", stats.vendors);
