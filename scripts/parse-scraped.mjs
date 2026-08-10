// Parse Firecrawl scraped markdown into a list of {name, url, price, image}.
//
// Heuristics:
//  - Each product block begins with `### [TITLE](URL)` (a heading link).
//  - The price lives in the next ~30 lines, formatted as `9,499৳` or `11,000.00৳`.
//  - For ranges like `2,599৳ –3,299৳`, extract the lower.
//  - If two prices appear (e.g. `~~9,500.00৳~~` then `8,000.00৳`), prefer the second (current sale).
//  - The product's main image is the FIRST `![](image-url)` in the block.
//
// Usage:  node scripts/parse-scraped.mjs <domain> <md-file> [<md-file>...] > out.json
//   domain ∈ {bliss,td,vibe,ez}

import { readFileSync } from "node:fs";

const [, , domain, ...files] = process.argv;
if (!domain || files.length === 0) {
  console.error("usage: parse-scraped.mjs <domain> <md>...");
  process.exit(1);
}

const PRODUCT_RE = /^###\s+\[([^\]]+)\]\((https?:\/\/[^)]+)\)/;
// Match `9,499৳` (BDT-after) and `৳ 9,499.00` / `৳9,499` (BDT-before).
const PRICE_RE = /(?:(\d{1,3}(?:,\d{3})*(?:\.\d+)?)\s*৳|৳\s?(\d{1,3}(?:,\d{3})*(?:\.\d+)?))/g;
// First markdown image in the block (excluding inline icons / emoji).
const IMAGE_RE = /!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/;

function stripQuery(u) {
  try {
    const url = new URL(u);
    // vibegaming's Shopify URLs add ?srsltid=...; drop the cwd.google.com tracking.
    if (url.searchParams.has("srsltid")) url.search = "";
    // Strip tech-diversity/bliss per_page repeat-params when collapsed.
    return url.toString().replace(/\/$/, "");
  } catch {
    return u;
  }
}

function normDomain(u, domain) {
  const cleaned = stripQuery(u);
  if (domain === "bliss") {
    return cleaned.replace(/^https?:\/\/theblisstronics\.com/, "");
  }
  if (domain === "td") {
    return cleaned.replace(/^https?:\/\/techdiversitybd\.com/, "");
  }
  if (domain === "vibe") {
    return cleaned.replace(/^https?:\/\/vibegaming\.com\.bd/, "");
  }
  if (domain === "ez") {
    return cleaned.replace(/^https?:\/\/ggezgadgets\.com/, "");
  }
  return cleaned;
}

function parsePrice(block) {
  // Convert all price tokens to numbers; prefer the LAST non-zero token
  // (current sale price appears after the crossed-out original).
  const matches = [];
  for (const m of block.matchAll(PRICE_RE)) {
    const raw = m[1] ?? m[2];
    const n = Number(raw.replace(/,/g, ""));
    if (Number.isFinite(n) && n > 0) matches.push(n);
  }
  if (matches.length === 0) return null;
  return matches[matches.length - 1];
}

const seen = new Map(); // url -> {name, url, price, image}

for (const file of files) {
  const text = readFileSync(file, "utf8");
  const lines = text.split(/\r?\n/);
  // Collect product anchors first; assign prices by scanning the window BEFORE each heading.
  const anchors = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(PRODUCT_RE);
    if (m) anchors.push({ idx: i, name: m[1].trim(), url: normDomain(m[2], domain) });
  }
  for (let k = 0; k < anchors.length; k++) {
    const start = anchors[k].idx + 1;
    const end = k + 1 < anchors.length ? anchors[k + 1].idx : lines.length;
    const block = lines.slice(start, end).join("\n");
    const price = parsePrice(block);
    const imgMatch = block.match(IMAGE_RE);
    const image = imgMatch ? imgMatch[1] : null;
    const { name, url } = anchors[k];
    seen.set(url, { name, url, price, image });
  }
}

const out = [...seen.values()];
console.log(JSON.stringify(out, null, 2));
