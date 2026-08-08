# Keyboard BD — Design Spec

**Date:** 2026-08-09
**Status:** Approved (in-progress)
**Owner:** AKG

## Purpose

A minimal, clean website that helps people in Bangladesh choose a mechanical
keyboard. Surfaces the catalog from the AKG × SamBoga tier list, links to
vendors, and lets a buyer put two boards side-by-side.

## Non-goals (v1)

- No user accounts, wishlists, comments, or notifications.
- No price-history charts.
- No admin UI — data is updated by re-running the build script.
- English only.
- No automated tests (manual clicking only).

## Data source

`AKG X SamBoga Keyboard Tier List and Pricing (1).xlsx` in repo root.
`scripts/build-data.mjs` reads it at build time and writes `data/keyboards.json`
and `data/vendors.json`. The build script runs as a prebuild step in
`package.json` (`"prebuild": "node scripts/build-data.mjs"`).

### Cleanup rules applied by the script

- Drop rows where `Keyboard Name` (col B) is empty or whitespace.
- Drop the `=IFERROR(__xludf.DUMMYFUNCTION(...))` AI-fill formulas in vendor
  columns (V/X/Z). Replace with `null`. Real vendor names are already in
  adjacent cells.
- Fix `Price Change` (col U): the sheet has `=T/S-1` (gives a negative decimal
  like `-0.18`). Replace with `(T - S) / S` and render as a percentage string.
- Normalize `Size` (col D):
  - `0.75` → `"75%"`, `0.65` → `"65%"`, `0.6` → `"60%"`, `1800.0` → `"Full Size"`.
  - `"TKL"` / `"Full Size"` pass through.
- Deduplicate by (normalized name + size). Keep the first occurrence.
- Generate a slug from the name: lowercase, hyphens, strip non-alphanumerics.
  Append `-size` if a duplicate slug would collide.
- Coerce numeric fields (`MRP`, `Current Price`) to numbers; store `null` if
  unparseable.
- For every keyboard, the vendor name cells (V/X/Z) and product-link cells
  (W/Y/AA) become an array `vendors: [{ name, url }, ...]`, skipping pairs
  where either is empty.

### Output schemas

`data/keyboards.json`
```json
{
  "slug": "mchose-g75-pro",
  "name": "Mchose G75 Pro",
  "type": "Mechanical",
  "size": "75%",
  "case": "Plastic",
  "colorway": "Black, White",
  "mounting": "Plate Gasket",
  "plate": "Polycarbonate",
  "keycaps": "Shinethrough PBT, Non-Shinethrough PBT",
  "triMode": true,
  "sound": "Thocky",
  "switchOptions": "Cabbage Tofu V2, Matcha Latte V2",
  "switchType": "Linear",
  "software": "Web App Based",
  "pollingHz": 1000,
  "batteryMah": 8000,
  "other": "N/A",
  "tier": "S",
  "mrp": 5500,
  "price": 4500,
  "priceChangePct": -18.18,
  "vendors": [
    { "name": "Tech Diversity", "url": "https://..." }
  ],
  "comments": "Crazy Value Considering Current Sale Offer",
  "imageUrl": "https://..."
}
```

`data/vendors.json`
```json
{
  "slug": "tech-diversity",
  "name": "Tech Diversity",
  "address": "...",
  "contact": "...",
  "facebook": "...",
  "website": "...",
  "social": "...",
  "hasPhysicalStore": true,
  "importsCustom": false,
  "distributorBrand": "Ajazz, ATK, Mchose",
  "remarks": "..."
}
```

## Routes

| Path | Purpose |
|---|---|
| `/` | Hero + tier chips + keyboard grid + vendor strip |
| `/keyboards/[slug]` | Keyboard detail with buy links and spec table |
| `/compare` | Side-by-side comparison, picks via `?a=slug&b=slug` |
| `/vendors/[slug]` | Vendor info + list of keyboards they sell |

All routes pre-built at export time. Static export (`output: 'export'`).

## Pages

### `/` Home

- Sticky header: logo, search bar (focuses on `/`), nav links.
- Hero: one-line tagline. Subtitle with row count, "Last updated <date>".
- Tier chips: `S` `A` `B` `C` — clicking filters the grid.
- Keyboard grid: 3 cols desktop / 2 tablet / 1 mobile. Card shows image, name,
  price, tier badge.
- Vendor strip: 10 vendor cards, click → vendor page.

### `/keyboards/[slug]`

- Two-column: image left, info right (image stacks above info on mobile).
- Info: name, type·size·tier row, current price, MRP strikethrough, % change.
- Buy buttons for every vendor that stocks it.
- "Add to compare" button → goes to `/compare?a=<slug>&b=...` (preserves the
  other side if already set).
- Spec table below.

### `/compare`

- Two search pickers at top; shareable URL encodes both slugs.
- Two side-by-side panels; mismatched spec fields highlighted, matching fields
  muted.
- Empty state: "Pick two keyboards to compare" with two search pickers.

### `/vendors/[slug]`

- Vendor header: name, contact, address, FB/website links, distributor brand
  badges.
- Remarks paragraph.
- List of every keyboard this vendor stocks with current price.

## Search

Client-side fuzzy search across the keyboard list. Match on name, type, size,
tier, vendor name. No server round-trip. 50 rows — `Array.filter` is plenty.

Keyboard shortcut: `/` focuses the header search.

## Filters

Home page has filter chips for Tier, Type, Size, Case. Multi-select. Active
filters persist in URL query (`?tier=S&size=75`). Shareable.

## Components

- `Header` — sticky, contains search + nav.
- `KeyboardCard` — image, name, price, tier badge.
- `SpecTable` — renders a keyboard's spec map as a two-column key/value table.
- `ComparePanel` — single panel in `/compare`.
- `SearchBox` — fuzzy match, keyboard navigable.
- `FilterChips` — multi-select, syncs with URL.
- `VendorCard` — logo placeholder + name.

## Tech

- **Next.js 15 App Router** with `output: 'export'`.
- **TypeScript** strict.
- **Tailwind CSS** for styling.
- **shadcn/ui** primitives: Button, Dialog (search picker), Input, Badge.
- **fzf-style fuzzy match** — `fzf` npm package (tiny, 1 dep, ~3kb).
- No state management library. URL is the source of truth for filters /
  comparison picks.

## File layout

```
AKG/
├── data/
│   ├── keyboards.json
│   └── vendors.json
├── scripts/
│   └── build-data.mjs
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── keyboards/[slug]/page.tsx
│   │   ├── compare/page.tsx
│   │   └── vendors/[slug]/page.tsx
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── KeyboardCard.tsx
│   │   ├── SpecTable.tsx
│   │   ├── ComparePanel.tsx
│   │   ├── SearchBox.tsx
│   │   ├── FilterChips.tsx
│   │   └── VendorCard.tsx
│   ├── lib/
│   │   ├── data.ts          // typed accessors over JSON
│   │   ├── search.ts        // fuzzy match helpers
│   │   └── types.ts         // shared TS types
│   └── styles/
│       └── globals.css
├── public/                  // static assets, logos
├── docs/superpowers/specs/
├── AKG X SamBoga Keyboard Tier List and Pricing (1).xlsx
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── README.md
```

## Data flow

```
xlsx ──build-data.mjs──▶ data/*.json
                            │
                            ▼
                  src/lib/data.ts (typed)
                            │
                            ▼
              App Router page components
                            │
                            ▼
                     Components + filters
                            │
                            ▼
                       Rendered HTML
```

All at build time. No runtime fetch.

## Error handling

- Empty/missing data fields: render nothing for that field; never display
  `null`, `undefined`, or raw empty strings.
- Missing images: card shows a neutral placeholder block; detail page shows
  "Image unavailable".
- Missing vendor URL: button disabled with `aria-disabled` + tooltip "Link
  unavailable".
- 404: Next.js default `not-found.tsx`.

## Acceptance criteria

The site ships when:

1. `npm run build` runs cleanly from a fresh clone, producing a static `out/`
   directory.
2. `/` lists every keyboard in the xlsx after cleanup.
3. Search filters the grid as the user types.
4. Tier / type / size / case chips filter the grid and the URL reflects them.
5. Every `/keyboards/[slug]` page lists every vendor that stocks that keyboard
   with a working link.
6. `/compare?a=slug1&b=slug2` renders both panels; mismatched fields are
   visually distinguished.
7. `/vendors/[slug]` lists every keyboard the vendor stocks.
8. Lighthouse perf score ≥ 90 on the home page.

## Future work (out of scope, listed so we don't lose them)

- Bengali translations.
- Price-history sparkline per keyboard.
- "Notify on price drop" via email.
- Admin UI to edit the JSON in the browser.
- RSS / Atom feed of price changes.
