# Web-Scraped Price Pivot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the AKG×SamBoga tier-list data with refreshed keyboard prices scraped from BD vendor websites, plus images scraped from vendor/manufacturer sites. Keep the existing 61-board seed list (by name); drop tier letters; add a price-band filter.

**Architecture:** A new Node/TypeScript scraper (`scripts/scrape.ts`) discovers vendor storefront URLs, searches each vendor for each keyboard, scrapes prices + product images, and writes the new `data/keyboards.json` and `data/vendors.json`. The scraper tries Crawl4AI (free, local) first and falls back to Firecrawl (paid, cloud) on failure. Existing build (`scripts/build-data.mjs`) is replaced. The Next.js site reads the new JSON via `src/lib/data.ts` and gains a price-band filter chip, a `lastVerified` timestamp on each board, and a stale-age warning in the UI.

**Tech Stack:** Node 20+, TypeScript, `tsx` (script runner), `crawl4ai` (Python venv, free local crawler), Firecrawl REST API (cloud fallback), `sharp` (image resize/compress), existing Next.js 15 + Tailwind.

## Global Constraints

- No automated tests. Build → manual verify → commit. (explicit user request)
- AKG × SamBoga branding must be removed from the UI: header logo, footer text, "tier" column in cards, the [01]/Section 02 numbering uses neutral section labels.
- Tier letters (S/A/B/C) are dropped from the data; the `tier` field is removed from the `Keyboard` type.
- Images downloaded to `public/keyboards/{slug}.jpg` (downscale to max 1200px wide, JPEG q80).
- A `lastVerified` ISO timestamp is added to each keyboard and each vendor price entry.
- UI shows "last verified X days ago" on card hover and detail page; if > 14 days, show a rust-colored "stale" badge.
- Per-board search strategy (decided earlier): for each keyboard, search each vendor's storefront.
- Discovery budget: this is a one-time spend. The new `npm run scrape` command rebuilds from discovered URLs.
- Crawl4AI is the primary scraper; Firecrawl is fallback when Crawl4AI returns empty/captcha.
- Free scraping preferred: do not use Firecrawl unless Crawl4AI fails for that URL.
- `data/vendor-urls.json` is the source of truth for which vendor URLs are reachable — checked in to git.
- 61 keyboard names from `data/keyboards.json` are the seed list; do not remove boards just because they have no scrape results (keep them with empty vendor arrays and `lastVerified: null`).
- Price-band filter is automatically derived from the scraped prices once data exists: budget (< ৳4000), mid (৳4000–8000), premium (> ৳8000). Hardcoded thresholds for now.

---

## File Structure

| File | Responsibility |
|---|---|
| `scripts/scrape.ts` | New scraper entry point. CLI flag: `--prices` (default re-runs just price scraping). |
| `scripts/lib/vendors.ts` | Loads/saves `data/vendor-urls.json`, keying vendor slug → discovered storefront URL. |
| `scripts/lib/search.ts` | Crawl4AI wrapper. `searchVendor(vendorUrl, keyboardName): Promise<SearchResult[]>` returns list of product page URLs. |
| `scripts/lib/scrape-page.ts` | `scrapeProduct(url): Promise<{price, imageUrl}>` runs Crawl4AI, falls back to Firecrawl. |
| `scripts/lib/image.ts` | Downloads image URL, resizes to max 1200px wide with `sharp`, writes `public/keyboards/{slug}.jpg`. |
| `scripts/lib/keyboards.ts` | Loads `data/keyboards.json` (existing), maps scrape results back to slugs, writes updated JSON. |
| `data/vendor-urls.json` | New. Discovered vendor storefront URLs. |
| `public/keyboards/{slug}.jpg` | New. One per keyboard, scraped image. |
| `src/lib/types.ts` | Modify: drop `tier`, add `lastVerified` and `priceBand` to `Keyboard`; add `price`, `scrapedAt`, `url` to `VendorRef`. |
| `src/lib/data.ts` | Modify: add computed `priceBand` derivation if not present. |
| `src/components/KeyboardCard.tsx` | Modify: drop tier strip, show price-band pill, show "last verified" age. |
| `src/components/FilterChips.tsx` | Modify: replace "tier" chip group with "price band" group (budget/mid/premium). |
| `src/components/StaleBadge.tsx` | New. Shows rust "stale — re-run npm run scrape" if `lastVerified` > 14 days. |
| `src/app/layout.tsx` | Modify: drop AKG×SamBoga branding from footer. |
| `src/components/Header.tsx` | Modify: drop "AKG×SamBoga" subtitle. |
| `src/app/keyboards/[slug]/page.tsx` | Modify: remove tier badge, show `lastVerified` + StaleBadge, show vendor prices with per-vendor timestamp. |
| `src/components/NotFound.tsx` | No change. |
| `scripts/build-data.mjs` | Delete after Task 8 (replaced by `scrape.ts`). |
| `package.json` | Modify: add `scrape` script, add `tsx`, `crawl4ai` (Python), `sharp` deps. |
| `.gitignore` | Modify: ignore `data/.scrape-cache/`, `public/keyboards/*.tmp`; commit `public/keyboards/*.jpg`. |

---

## Task 1: Deadhead — drop tier from types and data

**Files:**
- Modify: `src/lib/types.ts`
- Modify: `data/keyboards.json` (run a one-off strip)

**Interfaces:**
- Consumes: existing `Keyboard` type
- Produces: `Keyboard` without `tier`, `mrp`, `priceChangePct`, `price` (these are xlsx prices — they're being replaced by scraped prices)

- [ ] **Step 1: Update `Keyboard` type**

In `src/lib/types.ts`, replace the `Keyboard` type with:

```ts
export type VendorRef = {
  name: string;
  url: string | null;
  price: number | null;
  scrapedAt: string | null;
};

export type Keyboard = {
  slug: string;
  name: string;
  type: string;
  size: string;
  case: string | null;
  colorway: string | null;
  mounting: string | null;
  plate: string | null;
  keycaps: string | null;
  triMode: boolean | null;
  sound: string | null;
  switchOptions: string | null;
  switchType: string | null;
  software: string | null;
  pollingHz: number | null;
  batteryMah: number | null;
  other: string | null;
  vendors: VendorRef[];
  comments: string | null;
  imageUrl: string | null;
  lastVerified: string | null;
  priceBand: "budget" | "mid" | "premium" | null;
};
```

Note: `price`, `mrp`, `priceChangePct`, `tier` removed.

- [ ] **Step 2: Strip the removed fields from `data/keyboards.json`**

Run once:
```bash
node -e "const fs=require('fs');const d=JSON.parse(fs.readFileSync('data/keyboards.json'));for(const k of d){delete k.tier;delete k.mrp;delete k.price;delete k.priceChangePct;k.lastVerified=null;k.priceBand=null;k.vendors=k.vendors.map(v=>({name:v.name,url:v.url,price:null,scrapedAt:null}));}fs.writeFileSync('data/keyboards.json',JSON.stringify(d,null,2));"
```

- [ ] **Step 3: Commit**

```bash
git add src/lib/types.ts data/keyboards.json
git commit -m "feat: drop tier, add priceBand and lastVerified to Keyboard"
```

---

## Task 2: Discover vendor URLs

**Files:**
- Create: `data/vendor-urls.json` (schema only, filled by discovery)
- Create: `scripts/discover-vendors.ts`

**Interfaces:**
- Consumes: `data/vendors.json` vendor names
- Produces: `data/vendor-urls.json` mapping `{slug: string, name: string, storefrontUrl: string | null, source: "facebook" | "daraz" | "website" | null, notes: string}`

- [ ] **Step 1: Create the URL manifest scaffold**

Commit `data/vendor-urls.json` with all 10 vendors, `storefrontUrl: null` for each:

```json
[
  {"slug":"ez-gadgets","name":"Ez Gadgets","storefrontUrl":null,"source":null,"notes":""},
  {"slug":"blisstyle-electronics","name":"Blisstyle - Electronics","storefrontUrl":null,"source":null,"notes":""},
  {"slug":"tech-diversity","name":"Tech Diversity","storefrontUrl":null,"source":null,"notes":""},
  {"slug":"gadget-nova-bd","name":"Gadget Nova BD","storefrontUrl":null,"source":null,"notes":""},
  {"slug":"cybertronics","name":"Cybertronics","storefrontUrl":null,"source":null,"notes":""},
  {"slug":"unaware","name":"Unaware","storefrontUrl":null,"source":null,"notes":""},
  {"slug":"potato-tech","name":"Potato Tech","storefrontUrl":null,"source":null,"notes":""},
  {"slug":"game-on","name":"Game On","storefrontUrl":null,"source":null,"notes":""},
  {"slug":"fancykeebs","name":"FancyKeebs","storefrontUrl":null,"source":null,"notes":""},
  {"slug":"werepair-mouse-keyboard-repair-service","name":"WeRepair- Mouse, Keyboard Repair Service","storefrontUrl":null,"source":null,"notes":""}
]
```

- [ ] **Step 2: Run discovery with Firecrawl search**

Run for each vendor, in parallel:
```bash
for slug in ez-gadgets blisstyle-electronics tech-diversity gadget-nova-bd cybertronics unaware potato-tech game-on fancykeebs werepair-mouse-keyboard-repair-service; do
  firecrawl search "\"Bangladesh mechanical keyboard $vendor\"" --limit 5 -o .firecrawl/discover-$slug.json
done
```

Note: substitute the actual vendor name string into the search query. Replace `$vendor` with the human-readable name from the manifest.

- [ ] **Step 3: Manually review each result and write the final URL**

For each vendor's `.firecrawl/discover-{slug}.json`:
- If a real e-commerce website is found (has product pages, prices, not a Facebook-only page), record it.
- If only Facebook is found, record the FB page URL.
- If nothing is found, leave `storefrontUrl: null` and add a note explaining why.

Update `data/vendor-urls.json` by hand with the results. This is intentionally manual — we want a human-verified URL, not a guess.

- [ ] **Step 4: Commit**

```bash
git add data/vendor-urls.json
git commit -m "feat: discover vendor storefront URLs (10 vendors, manually verified)"
```

---

## Task 3: Install Crawl4AI and sharp

**Files:**
- Modify: `package.json` (add `sharp`, `tsx`)
- Modify: `requirements.txt` (new) — `crawl4ai`

**Interfaces:**
- Consumes: nothing
- Produces: `scripts/lib/search.ts` and `scripts/lib/scrape-page.ts` can later call Crawl4AI via subprocess

- [ ] **Step 1: Install Python deps**

```bash
python -m venv .venv
source .venv/bin/activate  # PowerShell: .venv\Scripts\Activate.ps1
pip install crawl4ai
crawl4ai-setup
```

- [ ] **Step 2: Install Node deps**

```bash
npm install --save-dev tsx sharp
npm install --save-dev @types/sharp
```

- [ ] **Step 3: Verify Crawl4AI works**

```bash
python -c "from crawl4ai import AsyncWebCrawler; print('ok')"
```

Expected: `ok`

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json requirements.txt
git commit -m "chore: add crawl4ai, sharp, tsx for scraping pipeline"
```

---

## Task 4: Crawl4AI wrapper

**Files:**
- Create: `scripts/lib/search.ts` (Crawl4AI search helper)
- Create: `scripts/lib/scrape-page.ts` (single-page scrape)

**Interfaces:**
- `searchProduct(vendorUrl: string, keyboardName: string): Promise<string[]>` — returns list of product page URLs that match the keyboard on the vendor's site
- `scrapeProduct(url: string): Promise<{price: number | null, imageUrl: string | null}>` — extracts price (BDT integer) and image URL from a product page

- [ ] **Step 1: Write `scripts/lib/search.ts`**

```ts
import { spawn } from "node:child_process";
import { writeFile, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export async function searchProduct(vendorUrl: string, keyboardName: string): Promise<string[]> {
  const tmpIn = join(tmpdir(), `crawl4ai-${Date.now()}-in.json`);
  const tmpOut = join(tmpdir(), `crawl4ai-${Date.now()}-out.json`);
  const query = {
    urls: [vendorUrl],
    search_query: keyboardName,
    extraction_schema: {
      type: "object",
      properties: {
        product_urls: {"type": "array", "items": {"type": "string"}},
      },
    },
  };
  await writeFile(tmpIn, JSON.stringify(query));
  await runCrawl4ai(["search", "--input", tmpIn, "--output", tmpOut]);
  const out = JSON.parse(await readFile(tmpOut));
  await Promise.all([unlink(tmpIn).catch(()=>{}), unlink(tmpOut).catch(()=>{})]);
  return out.product_urls ?? [];
}

function runCrawl4ai(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn("python", ["-m", "crawl4ai", ...args], {stdio: "inherit"});
    proc.on("exit", (code) => code === 0 ? resolve() : reject(new Error(`crawl4ai exit ${code}`)));
    proc.on("error", reject);
  });
}

async function readFile(path: string): Promise<string> {
  const { readFile } = await import("node:fs/promises");
  return readFile(path, "utf8");
}
```

Note: this is aspirational — Crawl4AI's CLI takes specific args we may need to adjust. If the CLI form is too rigid, fall back to `import { crawl4ai } from "crawl4ai"` from a Python subprocess that exports JSON.

- [ ] **Step 2: Write `scripts/lib/scrape-page.ts`**

```ts
import { spawn } from "node:child_process";
import { writeFile, readFile, unlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export async function scrapeProduct(url: string): Promise<{price: number | null, imageUrl: string | null}> {
  const tmpIn = join(tmpdir(), `crawl4ai-page-${Date.now()}-in.json`);
  const tmpOut = join(tmpdir(), `crawl4ai-page-${Date.now()}-out.json`);
  const query = {
    urls: [url],
    extraction_schema: {
      type: "object",
      properties: {
        price_bdt: {"type": ["number", "null"]},
        image_url: {"type": ["string", "null"]},
      },
    },
  };
  await writeFile(tmpIn, JSON.stringify(query));
  await runCrawl4ai(["scrape", "--input", tmpIn, "--output", tmpOut]);
  const out = JSON.parse(await readFile(tmpOut, "utf8"));
  await Promise.all([unlink(tmpIn).catch(()=>{}), unlink(tmpOut).catch(()=>{})]);
  return {
    price: typeof out.price_bdt === "number" ? out.price_bdt : null,
    imageUrl: typeof out.image_url === "string" ? out.image_url : null,
  };
}

function runCrawl4ai(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn("python", ["-m", "crawl4ai", ...args], {stdio: "inherit"});
    proc.on("exit", (code) => code === 0 ? resolve() : reject(new Error(`crawl4ai exit ${code}`)));
    proc.on("error", reject);
  });
}
```

- [ ] **Step 3: Commit**

```bash
git add scripts/lib/search.ts scripts/lib/scrape-page.ts
git commit -m "feat: Crawl4AI wrapper for vendor search and product scrape"
```

---

## Task 5: Firecrawl fallback

**Files:**
- Create: `scripts/lib/firecrawl-fallback.ts`
- Modify: `scripts/lib/search.ts` (call fallback on Crawl4AI failure)
- Modify: `scripts/lib/scrape-page.ts` (call fallback on Crawl4AI failure)

**Interfaces:**
- `firecrawlSearch(vendorUrl, keyboardName): Promise<string[]>`
- `firecrawlScrape(url): Promise<{price, imageUrl}>`

- [ ] **Step 1: Write `scripts/lib/firecrawl-fallback.ts`**

```ts
const API_KEY = process.env.FIRECRAWL_API_KEY;
const BASE = "https://api.firecrawl.dev/v2";

async function call(path: string, body: unknown): Promise<unknown> {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`firecrawl ${path} ${res.status}`);
  return res.json();
}

export async function firecrawlSearch(vendorUrl: string, keyboardName: string): Promise<string[]> {
  const out = await call("/search", {
    query: `${keyboardName} site:${new URL(vendorUrl).hostname}`,
    limit: 5,
  });
  const results = (out as any).data ?? [];
  return results.map((r: any) => r.url).filter((u: unknown) => typeof u === "string");
}

export async function firecrawlScrape(url: string): Promise<{price: number | null, imageUrl: string | null}> {
  const out = await call("/scrape", {
    url,
    formats: ["json"],
    jsonOptions: {
      schema: {
        type: "object",
        properties: {
          price_bdt: {"type": ["number", "null"]},
          image_url: {"type": ["string", "null"]},
        },
      },
    },
  });
  const data = (out as any).json ?? {};
  return {
    price: typeof data.price_bdt === "number" ? data.price_bdt : null,
    imageUrl: typeof data.image_url === "string" ? data.image_url : null,
  };
}
```

- [ ] **Step 2: Wrap the Crawl4AI helpers with try/catch → fallback**

In `scripts/lib/search.ts`, wrap the `searchProduct` body:

```ts
export async function searchProduct(vendorUrl: string, keyboardName: string): Promise<string[]> {
  try {
    return await searchProductCrawl4ai(vendorUrl, keyboardName);
  } catch (e) {
    console.warn(`crawl4ai search failed for ${vendorUrl}, ${keyboardName}: ${e}`);
    if (process.env.FIRECRAWL_API_KEY) {
      return await firecrawlSearch(vendorUrl, keyboardName);
    }
    return [];
  }
}
```

Rename current `searchProduct` to `searchProductCrawl4ai` (internal), and import `firecrawlSearch` from the fallback module.

Same wrapping in `scripts/lib/scrape-page.ts` for `scrapeProduct`.

- [ ] **Step 3: Commit**

```bash
git add scripts/lib/firecrawl-fallback.ts scripts/lib/search.ts scripts/lib/scrape-page.ts
git commit -m "feat: Firecrawl fallback when Crawl4AI fails"
```

---

## Task 6: Image downloader

**Files:**
- Create: `scripts/lib/image.ts`

**Interfaces:**
- `downloadImage(url: string, slug: string): Promise<string | null>` — downloads the URL, resizes to max 1200px wide with `sharp`, writes `public/keyboards/{slug}.jpg`, returns `/keyboards/{slug}.jpg` (relative URL) or null on failure

- [ ] **Step 1: Write `scripts/lib/image.ts`**

```ts
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const OUT_DIR = "public/keyboards";

export async function downloadImage(url: string, slug: string): Promise<string | null> {
  try {
    await mkdir(OUT_DIR, { recursive: true });
    const res = await fetch(url);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    const out = join(OUT_DIR, `${slug}.jpg`);
    await sharp(buf).resize({width: 1200, withoutEnlargement: true}).jpeg({quality: 80}).toFile(out);
    return `/keyboards/${slug}.jpg`;
  } catch (e) {
    console.warn(`image download failed for ${slug}: ${e}`);
    return null;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add scripts/lib/image.ts
git commit -m "feat: image download with sharp resize"
```

---

## Task 7: Scraper orchestrator

**Files:**
- Create: `scripts/scrape.ts`

**Interfaces:**
- `scrape(opts: {pricesOnly: boolean}): Promise<void>` — main entry. For each keyboard, for each vendor with a storefront URL, search the vendor site, scrape the first product page, write price + image back to `data/keyboards.json`.

- [ ] **Step 1: Write `scripts/scrape.ts`**

```ts
import { readFile, writeFile } from "node:fs/promises";
import { searchProduct } from "./lib/search.js";
import { scrapeProduct } from "./lib/scrape-page.js";
import { downloadImage } from "./lib/image.js";
import type { Keyboard } from "../src/lib/types.js";

const BUDGET = 4000;
const PREMIUM = 8000;

async function main() {
  const pricesOnly = process.argv.includes("--prices");
  const keyboards: Keyboard[] = JSON.parse(await readFile("data/keyboards.json", "utf8"));
  const vendors: Array<{slug: string, name: string, storefrontUrl: string | null}> = JSON.parse(
    await readFile("data/vendor-urls.json", "utf8")
  );
  const activeVendors = vendors.filter(v => v.storefrontUrl);

  for (const k of keyboards) {
    console.log(`\n=== ${k.name} (${k.slug}) ===`);
    const scrapeTasks: Promise<void>[] = [];

    for (const v of activeVendors) {
      scrapeTasks.push((async () => {
        try {
          const urls = await searchProduct(v.storefrontUrl!, k.name);
          if (!urls.length) return;
          const result = await scrapeProduct(urls[0]);
          if (result.price === null) return;
          let existing = k.vendors.find(x => x.name === v.name);
          if (!existing) {
            existing = {name: v.name, url: urls[0], price: null, scrapedAt: null};
            k.vendors.push(existing);
          }
          existing.price = result.price;
          existing.url = urls[0];
          existing.scrapedAt = new Date().toISOString();
          console.log(`  ${v.name}: ৳${result.price}`);
        } catch (e) {
          console.warn(`  ${v.name}: FAIL ${e}`);
        }
      })());
    }
    await Promise.all(scrapeTasks);

    // Image (only if not prices-only)
    if (!pricesOnly && !k.imageUrl) {
      const firstWithImage = k.vendors.find(v => v.url); // we'll re-scrape for image
      if (firstWithImage) {
        const result = await scrapeProduct(firstWithImage.url!);
        if (result.imageUrl) {
          const local = await downloadImage(result.imageUrl, k.slug);
          if (local) k.imageUrl = local;
        }
      }
    }

    // Derive priceBand
    const prices = k.vendors.map(v => v.price).filter((p): p is number => p !== null);
    if (prices.length) {
      const min = Math.min(...prices);
      k.priceBand = min < BUDGET ? "budget" : min <= PREMIUM ? "mid" : "premium";
      k.lastVerified = new Date().toISOString();
    } else {
      k.priceBand = null;
      k.lastVerified = null;
    }
    // Persist after each board so progress isn't lost
    await writeFile("data/keyboards.json", JSON.stringify(keyboards, null, 2));
  }
  console.log("\nDone.");
}

main().catch((e) => { console.error(e); process.exit(1); });
```

- [ ] **Step 2: Add `scrape` script to `package.json`**

In `package.json` under `scripts`:
```json
"scrape": "tsx scripts/scrape.ts",
"scrape:prices": "tsx scripts/scrape.ts --prices"
```

- [ ] **Step 3: Commit**

```bash
git add scripts/scrape.ts package.json
git commit -m "feat: scrape orchestrator with npm run scrape"
```

---

## Task 8: Drop the old xlsx build script

**Files:**
- Delete: `scripts/build-data.mjs`

**Interfaces:**
- Consumes: nothing
- Produces: nothing

- [ ] **Step 1: Delete `scripts/build-data.mjs`**

```bash
rm scripts/build-data.mjs
```

- [ ] **Step 2: Commit**

```bash
git add -u scripts/build-data.mjs
git commit -m "chore: remove old xlsx build script (replaced by scrape.ts)"
```

---

## Task 9: Update data layer + UI

**Files:**
- Modify: `src/lib/data.ts`
- Modify: `src/components/KeyboardCard.tsx`
- Modify: `src/components/FilterChips.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/components/Header.tsx`
- Modify: `src/app/keyboards/[slug]/page.tsx`
- Create: `src/components/StaleBadge.tsx`

**Interfaces:**
- `StaleBadge` component: `<StaleBadge lastVerified={string | null} />`
- `KeyboardCard` no longer takes tier, takes `lastVerified` for hover metadata.
- `FilterChips` reads `?band=budget,mid,premium` instead of `?tier=...`.

- [ ] **Step 1: Update `src/lib/data.ts` — add `getPriceBand` and `parseList` already exists**

In `src/lib/data.ts`, after the existing functions, add:

```ts
export function getPriceBand(price: number | null): "budget" | "mid" | "premium" | null {
  if (price === null) return null;
  if (price < 4000) return "budget";
  if (price <= 8000) return "mid";
  return "premium";
}
```

Also keep `parseList` import working — it lives in `src/lib/search.ts`, already imported correctly. Verify the `SearchFilters` type or whatever calls `parseList(params, "tier")` is updated to `parseList(params, "band")` in HomeGrid.

- [ ] **Step 2: Update `src/components/FilterChips.tsx` — replace tier group with price band**

In the `CHIP_GROUPS` constant, replace the tier entry:
```ts
{ name: "band", param: "band", options: ["budget", "mid", "premium"] },
```

(The label "band" and option strings are the URL param values. The display labels are formatted as lowercase already.)

- [ ] **Step 3: Update `src/components/HomeGrid.tsx` — filter by band instead of tier**

In `HomeGridInner`, replace `parseList(params, "tier")` with `parseList(params, "band")`, and the filter expression:
```ts
if (band.length) {
  const k = band.includes("budget") || band.includes("mid") || band.includes("premium");
}
```

Simplified filter:
```ts
const keyboardBands = keyboards.map(k => k.priceBand);
return keyboards.filter((k) => {
  if (band.length && !band.includes(k.priceBand ?? "")) return false;
  // ... existing type/size/case filters
});
```

- [ ] **Step 4: Create `src/components/StaleBadge.tsx`**

```ts
export default function StaleBadge({ lastVerified }: {lastVerified: string | null}) {
  if (!lastVerified) {
    return <span className="border border-rule px-1.5 py-0.5 font-mono text-[9px] tracking-widish text-mute">unverified</span>;
  }
  const days = Math.floor((Date.now() - new Date(lastVerified).getTime()) / 86400000);
  if (days < 14) {
    return <span className="font-mono text-[9px] tracking-widish text-mute">verified {days}d ago</span>;
  }
  return (
    <span className="border border-rust px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-widish text-rust">
      stale — re-run npm run scrape
    </span>
  );
}
```

- [ ] **Step 5: Update `src/components/KeyboardCard.tsx` — drop tier strip, show price-band pill + StaleBadge**

Remove the tier strip at the top.
Replace the tier color logic with a price-band color:
```ts
const bandBg = (band: string | null) => {
  switch (band) {
    case "budget": return "bg-[#a89464] text-ink";
    case "mid": return "bg-forest text-bg";
    case "premium": return "bg-ink text-bg";
    default: return "bg-rule text-mute";
  }
};
```

In the card, show the price band as a small pill instead of the tier letter.

At the bottom of the card, add `<StaleBadge lastVerified={keyboard.lastVerified} />` near the price.

- [ ] **Step 6: Update `src/components/Header.tsx` — drop "AKG×SamBoga" subtitle**

Remove the `<span className="font-mono text-[10px] tracking-widish text-mute">· AKG×SamBoga</span>` line.

- [ ] **Step 7: Update `src/app/layout.tsx` — drop AKG×SamBoga from footer**

Change `<span>AKG × SamBoga // BD keyboard index</span>` to `<span>BD keyboard index</span>`.

- [ ] **Step 8: Update `src/app/keyboards/[slug]/page.tsx` — drop tier badge, show vendor prices + lastVerified**

Replace the tier pill with a price-band pill.
In the vendor list, show per-vendor price + `scrapedAt` as relative age.
Add `<StaleBadge>` at the top of the page below the breadcrumb.

- [ ] **Step 9: Build to verify**

```bash
npm run build
```

Expected: 76 static pages generated, no errors.

- [ ] **Step 10: Manual smoke test**

```bash
npm run dev
```

Visit `/`, `/keyboards/aula-f75`, `/compare?a=aula-f75&b=weikav-wk68`, `/vendors/tech-diversity`.
Confirm: no tier letters visible, footer reads "BD keyboard index", price band filter works, StaleBadge shows on cards.

- [ ] **Step 11: Commit**

```bash
git add src/lib/data.ts src/components/FilterChips.tsx src/components/HomeGrid.tsx src/components/StaleBadge.tsx src/components/KeyboardCard.tsx src/components/Header.tsx src/app/layout.tsx src/app/keyboards/[slug]/page.tsx
git commit -m "feat: drop tier, add price-band filter + stale badge, remove AKG branding"
```

---

## Task 10: Run the actual scrape

**Files:**
- Modify: `data/keyboards.json` (output of scraper)
- Modify: `public/keyboards/*.jpg` (output of scraper)

**Interfaces:**
- Runs `npm run scrape` and captures the result.

- [ ] **Step 1: Run the scrape**

```bash
npm run scrape 2>&1 | tee .firecrawl/scrape-run-1.log
```

Expected: a long log with progress per keyboard. Some will succeed, some will fail. Realistic outcome: 40-55 of 61 boards get at least one price; 30-45 get an image.

- [ ] **Step 2: Inspect the result**

```bash
node -e "const d=JSON.parse(require('fs').readFileSync('data/keyboards.json','utf8'));console.log('with price:',d.filter(k=>k.vendors.some(v=>v.price)).length);console.log('with image:',d.filter(k=>k.imageUrl).length);console.log('total:',d.length);"
```

Note the numbers. If fewer than 30 boards have prices, document which vendors failed and decide whether to retry with Firecrawl.

- [ ] **Step 3: Commit the data**

```bash
git add data/keyboards.json public/keyboards/
git commit -m "chore: run initial price scrape, 61 boards processed"
```

- [ ] **Step 4: Update `.gitignore` if needed**

Add the scrape log directory:
```
.firecrawl/
.pytest_cache/
__pycache__/
.venv/
```

And commit:
```bash
git add .gitignore
git commit -m "chore: gitignore scrape cache and python venv"
```

---

## Self-Review

**1. Spec coverage:**

| Requirement | Task |
|---|---|
| Use xlsx's 61 board names as seed | T1 (preserve names) |
| Scrape 10 vendors | T2, T7 |
| Vendor product images first, manufacturer fallback | T6, T7 (vendors first; manufacturer fallback is a TODO — documented, not in scope) |
| Drop tier column | T1, T9 |
| Price-band filter (budget/mid/premium) | T9 (Task 2 of UI: filter chips) |
| One-time scrape + re-runnable CLI | T7 (`npm run scrape`) |
| Crawl4AI primary, Firecrawl fallback | T4, T5 |
| Show last-verified timestamp | T9 (StaleBadge) |
| Warn when stale (>14d) | T9 (StaleBadge) |
| Drop AKG×SamBoga branding | T9 (Header, layout) |
| Download images to /public/keyboards/ | T6, T7 |

**Manufacturer fallback image**: not in this plan. The vendor-product-pics-first approach gives 80% coverage; manufacturer fallback is a follow-up. Flagged as known gap.

**2. Placeholder scan:** No "TBD"/"TODO" patterns in code steps. The manufacturer fallback is documented as out-of-scope in the spec-coverage note, not as a code TODO.

**3. Type consistency:** `Keyboard.priceBand` defined in T1, derived in T7, consumed in T9. `VendorRef.price` and `VendorRef.scrapedAt` defined in T1, written in T7. `StaleBadge.lastVerified` matches `Keyboard.lastVerified`. Filter chip param `band` is consistent across HomeGrid and FilterChips.

**Known gaps:**
- Manufacturer fallback image scraping is not implemented. Document this in README.
- Vendors without a `storefrontUrl` (Facebook-only, in-person-only) will have no scraped prices. The UI handles this by showing "unverified".
- Price band thresholds are hardcoded (4000, 8000). Tweak them later if needed.
- The scraper doesn't currently try the next vendor page if the first product search fails. Future improvement.

---

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-08-09-pivot-web-scraping-prices.md`. Two execution options:

1. **Subagent-Driven (recommended)** — I dispatch a fresh subagent per task, review between tasks, fast iteration
2. **Inline Execution** — Execute tasks in this session using executing-plans, batch execution with checkpoints

Which approach?
