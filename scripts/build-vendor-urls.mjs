// Merge scraped vendor catalogs into data/vendor-urls.json.
// Adds a `productCount` field per vendor and updates the `notes` string.
import { readFileSync, writeFileSync } from "node:fs";

const SCRAPED = [
  {
    slug: "ez-gadgets",
    name: "Ez Gadgets",
    storefrontUrl: "https://ggezgadgets.com/product-category/peripherals/keyboard/",
    src: ".firecrawl/ez-gadgets-keyboards.json",
    siteHost: "ggezgadgets.com",
  },
  {
    slug: "blisstyle-electronics",
    name: "Blisstyle - Electronics",
    storefrontUrl: "https://theblisstronics.com/gaming-gear/mechanical-keyboard/",
    src: ".firecrawl/bliss-keyboards.json",
    siteHost: "theblisstronics.com",
  },
  {
    slug: "tech-diversity",
    name: "Tech Diversity",
    storefrontUrl: "https://techdiversitybd.com/keyboard/",
    src: ".firecrawl/tech-diversity-keyboards.json",
    siteHost: "techdiversitybd.com",
  },
  {
    slug: "vibe-gaming",
    name: "Vibe Gaming",
    storefrontUrl: "https://vibegaming.com.bd/product-category/keyboards/",
    src: ".firecrawl/vibe-keyboards.json",
    siteHost: "vibegaming.com.bd",
  },
];

const VENDORS_PATH = "data/vendor-urls.json";
const vendors = JSON.parse(readFileSync(VENDORS_PATH, "utf8"));
const today = "2026-08-09";

for (const cfg of SCRAPED) {
  let products = [];
  try {
    products = JSON.parse(readFileSync(cfg.src, "utf8"));
  } catch {
    // skip if no scraped file yet
  }
  const count = products.length;
  const priced = products.filter((p) => p.price !== null).length;
  let entry = vendors.find((v) => v.slug === cfg.slug);
  if (!entry) {
    entry = {
      slug: cfg.slug,
      name: cfg.name,
      storefrontUrl: cfg.storefrontUrl,
      source: "website",
      notes: "",
    };
    vendors.push(entry);
  }
  entry.storefrontUrl = cfg.storefrontUrl;
  entry.scrapedAt = count > 0 ? new Date().toISOString() : null;
  entry.productCatalog = {
    siteHost: cfg.siteHost,
    productCount: count,
    productsWithPrice: priced,
    fetchedAt: today,
  };
  let note;
  if (count === 0) {
    note = `WAF 403 from ${cfg.siteHost} — scraping not possible without browser. Use manual entry.`;
  } else {
    note = `Scraped ${count} keyboards (${priced} with prices) on ${today} from ${cfg.siteHost}.`;
  }
  // Replace prior scrape-note segments so re-runs don't append duplicates.
  const noteSep = " | ";
  const prior = (entry.notes || "").split(noteSep);
  const kept = prior.filter((seg) => !seg.startsWith("Scraped ") && !seg.startsWith("WAF 403 "));
  const merged = [...kept, note].filter(Boolean);
  entry.notes = merged.join(noteSep);
}

writeFileSync(VENDORS_PATH, JSON.stringify(vendors, null, 2));
console.log("vendor-urls.json updated");
