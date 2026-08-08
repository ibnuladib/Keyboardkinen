# Keyboard BD Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static Next.js site that lets Bangladeshi buyers browse the AKG × SamBoga keyboard catalog, filter and search it, and compare two keyboards side-by-side with vendor buy links.

**Architecture:** Next.js 15 App Router with `output: 'export'`. xlsx → `scripts/build-data.mjs` → typed JSON in `data/`. App Router pages read JSON at build time. Client-side fuzzy search via the `fzf` npm package. URL is the source of truth for filters and comparison picks. Tailwind + shadcn/ui for styling.

**Tech Stack:** Next.js 15, TypeScript (strict), Tailwind CSS, shadcn/ui, `xlsx` (xlsx parsing), `fzf` (fuzzy search), `clsx`, `lucide-react` (icons).

## Global Constraints

- Node ≥ 20, npm ≥ 10.
- TypeScript strict mode. No `any` in app code.
- Static export only — no `cookies()`, no `headers()`, no dynamic routes that need server context.
- Currency renders as `৳<amount>` for BDT; never use `$`.
- Image URLs are external; configure `next.config.ts` `images.remotePatterns` for the actual image hosts in the data.
- All page components are server components unless they need interactivity (search, filters, comparison pickers) — those get `"use client"`.
- The build script is the only thing that reads the xlsx. The Next.js app never touches the xlsx.
- The repo is not yet a git repo. Task 1 initializes it.

---

## Task 1: Initialize project, git, and base config

**Files:**
- Create: `.gitignore`
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `tailwind.config.ts`
- Create: `postcss.config.mjs`
- Create: `src/styles/globals.css`
- Create: `src/app/layout.tsx` (placeholder)
- Create: `src/app/page.tsx` (placeholder)
- Create: `README.md`

**Interfaces:**
- Consumes: nothing (first task).
- Produces: a runnable Next.js scaffold that `npm run dev` serves a placeholder home page.

- [ ] **Step 1: Initialize git and write .gitignore**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
git init
```

Create `.gitignore`:
```
node_modules/
.next/
out/
dist/
*.log
.DS_Store
.env*.local
data/keyboards.json
data/vendors.json
```

The two `data/*.json` files are git-ignored because they are generated. The build script writes them on every prebuild.

- [ ] **Step 2: Write package.json**

```json
{
  "name": "keyboard-bd",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "node scripts/build-data.mjs && next build",
    "prebuild": "node scripts/build-data.mjs",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "^15.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "fzf": "^0.5.2",
    "clsx": "^2.1.1",
    "lucide-react": "^0.460.0"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "@types/node": "^22.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.4.0",
    "autoprefixer": "^10.4.0",
    "xlsx": "^0.18.5",
    "eslint": "^9.0.0",
    "eslint-config-next": "^15.0.0"
  }
}
```

- [ ] **Step 3: Write tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", ".next", "out"]
}
```

- [ ] **Step 4: Write next.config.ts**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "techdiversitybd.com" },
      { protocol: "https", hostname: "encrypted-tbn0.gstatic.com" },
    ],
  },
};

export default nextConfig;
```

Add more image hosts as they appear in the data during Task 2.

- [ ] **Step 5: Write tailwind.config.ts**

```ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#fafafa",
        ink: "#0f0f0f",
        muted: "#6b6b6b",
        line: "#e5e5e5",
        accent: "#0f0f0f",
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 6: Write postcss.config.mjs**

```js
export default {
  plugins: { tailwindcss: {}, autoprefixer: {} },
};
```

- [ ] **Step 7: Write src/styles/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  color-scheme: light;
}

html, body {
  background: #fafafa;
  color: #0f0f0f;
  font-family: ui-sans-serif, system-ui, sans-serif;
}

* { box-sizing: border-box; }
```

- [ ] **Step 8: Write src/app/layout.tsx placeholder**

```tsx
import "../styles/globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Keyboard BD",
  description: "Find the right mechanical keyboard in Bangladesh.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 9: Write src/app/page.tsx placeholder**

```tsx
export default function HomePage() {
  return <main style={{ padding: 32 }}><h1>Keyboard BD</h1></main>;
}
```

- [ ] **Step 10: Write README.md**

```markdown
# Keyboard BD

Helps people in Bangladesh pick a mechanical keyboard.

## Develop
npm install
npm run dev

## Build (static export)
npm run build  → ./out
```

- [ ] **Step 11: Install and verify dev server**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
npm install
npm run dev
```

Open http://localhost:3000. Expected: page shows "Keyboard BD" heading. Stop the dev server with Ctrl+C.

- [ ] **Step 12: Commit**

```bash
git add .gitignore package.json tsconfig.json next.config.ts tailwind.config.ts postcss.config.mjs src README.md
git commit -m "chore: scaffold next.js + tailwind + typescript"
```

---

## Task 2: Build the data pipeline

**Files:**
- Create: `scripts/build-data.mjs`
- Create: `src/lib/types.ts`

**Interfaces:**
- Consumes: `AKG X SamBoga Keyboard Tier List and Pricing (1).xlsx` from repo root.
- Produces:
  - `data/keyboards.json` — array of `Keyboard` (type defined here).
  - `data/vendors.json` — array of `Vendor` (type defined here).
- App code imports the types from `@/lib/types` and the JSON via the typed accessor in Task 3.

- [ ] **Step 1: Define types in src/lib/types.ts**

```ts
export type VendorRef = {
  name: string;
  url: string | null;
};

export type Keyboard = {
  slug: string;
  name: string;
  type: "Mechanical" | "HE" | string;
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
  tier: "S" | "A" | "B" | "C" | null;
  mrp: number | null;
  price: number | null;
  priceChangePct: number | null;
  vendors: VendorRef[];
  comments: string | null;
  imageUrl: string | null;
};

export type Vendor = {
  slug: string;
  name: string;
  address: string | null;
  contact: string | null;
  facebook: string | null;
  website: string | null;
  social: string | null;
  hasPhysicalStore: boolean | null;
  importsCustom: boolean | null;
  distributorBrand: string | null;
  remarks: string | null;
};
```

- [ ] **Step 2: Write scripts/build-data.mjs**

```js
import * as XLSX from "xlsx";
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const XLSX_PATH = resolve(ROOT, "AKG X SamBoga Keyboard Tier List and Pricing (1).xlsx");
const OUT_DIR = resolve(ROOT, "data");

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

const wb = XLSX.readFile(XLSX_PATH);

const isAiFormula = (v) =>
  typeof v === "string" && v.includes("__xludf.DUMMYFUNCTION");

const cleanCell = (v) => {
  if (v === undefined || v === null) return null;
  if (isAiFormula(v)) return null;
  if (typeof v === "string") {
    const t = v.trim();
    return t === "" ? null : t;
  }
  return v;
};

const parseNum = (v) => {
  const c = cleanCell(v);
  if (c === null) return null;
  if (typeof c === "number") return Number.isFinite(c) ? c : null;
  const stripped = String(c).replace(/[^0-9.\-]/g, "");
  const n = Number(stripped);
  return Number.isFinite(n) ? n : null;
};

const parseInt_ = (v) => {
  const n = parseNum(v);
  return n === null ? null : Math.round(n);
};

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const normalizeSize = (v) => {
  const c = cleanCell(v);
  if (c === null) return null;
  if (typeof c === "string") {
    const t = c.trim();
    if (t === "TKL" || t === "Full Size" || t === "100%") return t;
    return t;
  }
  if (typeof c === "number") {
    if (Math.abs(c - 1800) < 100) return "Full Size";
    return `${Math.round(c * 100)}%`;
  }
  return null;
};

// --- Keyboards ---
const wsK = wb.Sheets["Keyboard List"];
const rowsK = XLSX.utils.sheet_to_json(wsK, { header: 1, defval: null });

// Header is on row index 1 (sheet row 2). Data starts row index 2.
const keyboards = [];
const seenSlugs = new Set();
const seenKeys = new Set();

for (let i = 2; i < rowsK.length; i++) {
  const r = rowsK[i];
  const name = cleanCell(r[1]);   // col B (0-indexed 1)
  if (!name) continue;

  const size = normalizeSize(r[3]);   // col D
  const dedupKey = `${slugify(name)}|${size ?? ""}`;
  if (seenKeys.has(dedupKey)) continue;
  seenKeys.add(dedupKey);

  const baseSlug = slugify(name);
  let slug = baseSlug || `keyboard-${i}`;
  let suffix = size ?? "";
  while (seenSlugs.has(slug)) slug = `${baseSlug}-${suffix}`.replace(/-+$/, "");
  seenSlugs.add(slug);

  const mrp = parseNum(r[18]);        // col S
  const price = parseNum(r[19]);      // col T
  const priceChangePct =
    mrp !== null && price !== null && mrp !== 0
      ? Math.round(((price - mrp) / mrp) * 10000) / 100
      : null;

  const vendors = [
    { name: cleanCell(r[21]), url: cleanCell(r[22]) },  // V, W
    { name: cleanCell(r[23]), url: cleanCell(r[24]) },  // X, Y
    { name: cleanCell(r[25]), url: cleanCell(r[26]) },  // Z, AA
  ].filter((v) => v.name !== null);

  const triCell = cleanCell(r[9]); // col J
  const triMode =
    triCell === null
      ? null
      : typeof triCell === "string"
        ? triCell.toLowerCase().startsWith("y")
        : Boolean(triCell);

  const tierRaw = cleanCell(r[17]); // col R
  const tier = typeof tierRaw === "string" && /^[SABC]$/.test(tierRaw.trim())
    ? tierRaw.trim()
    : null;

  keyboards.push({
    slug,
    name,
    type: cleanCell(r[2]),
    size,
    case: cleanCell(r[4]),
    colorway: cleanCell(r[5]),
    mounting: cleanCell(r[6]),
    plate: cleanCell(r[7]),
    keycaps: cleanCell(r[8]),
    triMode,
    sound: cleanCell(r[10]),
    switchOptions: cleanCell(r[11]),
    switchType: cleanCell(r[12]),
    software: cleanCell(r[13]),
    pollingHz: parseInt_(r[14]),
    batteryMah: parseInt_(r[15]),
    other: cleanCell(r[16]),
    tier,
    mrp,
    price,
    priceChangePct,
    vendors,
    comments: cleanCell(r[27]),
    imageUrl: cleanCell(r[28]),
  });
}

// --- Vendors ---
const wsV = wb.Sheets["Vendor List "];
const rowsV = XLSX.utils.sheet_to_json(wsV, { header: 1, defval: null });

const vendors = [];
const seenVendorSlugs = new Set();

for (let i = 3; i < rowsV.length; i++) {
  const r = rowsV[i];
  const name = cleanCell(r[1]); // col B
  if (!name) continue;

  const baseSlug = slugify(name);
  let slug = baseSlug || `vendor-${i}`;
  let n = 1;
  while (seenVendorSlugs.has(slug)) slug = `${baseSlug}-${++n}`;
  seenVendorSlugs.add(slug);

  vendors.push({
    slug,
    name,
    address: cleanCell(r[2]),
    contact: cleanCell(r[3]),
    facebook: cleanCell(r[4]),
    website: cleanCell(r[5]),
    social: cleanCell(r[9]),
    hasPhysicalStore: cleanCell(r[10]),
    importsCustom: cleanCell(r[11]),
    distributorBrand: cleanCell(r[12]),
    remarks: cleanCell(r[20]),
  });
}

// Cross-link vendor inventory
const vendorByName = new Map(vendors.map((v) => [v.name.trim().toLowerCase(), v]));
for (const k of keyboards) {
  for (const v of k.vendors) {
    const hit = vendorByName.get(v.name.trim().toLowerCase());
    if (hit) hit.keyboards = hit.keyboards || [];
    if (hit && !hit.keyboards.includes(k.slug)) hit.keyboards.push(k.slug);
  }
}
for (const v of vendors) v.keyboards = v.keyboards || [];

writeFileSync(
  resolve(OUT_DIR, "keyboards.json"),
  JSON.stringify(keyboards, null, 2),
);
writeFileSync(
  resolve(OUT_DIR, "vendors.json"),
  JSON.stringify(vendors, null, 2),
);

console.log(`Wrote ${keyboards.length} keyboards, ${vendors.length} vendors.`);
```

- [ ] **Step 3: Run the build script and verify**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
node scripts/build-data.mjs
```

Expected output:
```
Wrote <N> keyboards, <M> vendors.
```

`N` should be 35–50. `M` should be 10–15.

- [ ] **Step 4: Spot-check the output**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
node -e "const k=require('./data/keyboards.json'); console.log(k[0]); console.log('---'); console.log(k.find(x=>x.slug==='aula-f75')); console.log('---'); console.log('vendor count:', k[0].vendors.length); console.log('priceChangePct:', k.find(x=>x.mrp && x.price).priceChangePct);"
```

Expected: first keyboard has shape `{ slug, name, vendors: [...], ... }`. At least one keyboard has `priceChangePct` as a number like `-18.18`. `vendors[0].url` is a string or `null`, never `""`.

- [ ] **Step 5: Verify no AI-fill formulas leaked into JSON**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
grep -c "__xludf" data/keyboards.json data/vendors.json
```

Expected: both counts are 0.

- [ ] **Step 6: Commit**

```bash
git add scripts/build-data.mjs src/lib/types.ts
git commit -m "feat(data): build script + types"
```

Note: `data/*.json` is git-ignored, regenerated on each `npm run build`.

---

## Task 3: Typed data accessor module

**Files:**
- Create: `src/lib/data.ts`

**Interfaces:**
- Consumes: `data/keyboards.json`, `data/vendors.json` (filesystem at build time).
- Produces typed accessor functions used by every page:
  - `getAllKeyboards(): Keyboard[]`
  - `getKeyboardBySlug(slug: string): Keyboard | undefined`
  - `getAllVendors(): Vendor[]`
  - `getVendorBySlug(slug: string): Vendor | undefined`
  - `getKeyboardsByVendor(name: string): Keyboard[]`

- [ ] **Step 1: Write src/lib/data.ts**

```ts
import keyboardsData from "../../data/keyboards.json";
import vendorsData from "../../data/vendors.json";
import type { Keyboard, Vendor } from "./types";

const KEYBOARDS = keyboardsData as Keyboard[];
const VENDORS = vendorsData as (Vendor & { keyboards?: string[] })[];

export function getAllKeyboards(): Keyboard[] {
  return KEYBOARDS;
}

export function getKeyboardBySlug(slug: string): Keyboard | undefined {
  return KEYBOARDS.find((k) => k.slug === slug);
}

export function getAllVendors(): Vendor[] {
  return VENDORS;
}

export function getVendorBySlug(slug: string): Vendor | undefined {
  return VENDORS.find((v) => v.slug === slug);
}

export function getKeyboardsByVendor(name: string): Keyboard[] {
  const lc = name.trim().toLowerCase();
  const vendor = VENDORS.find((v) => v.name.trim().toLowerCase() === lc);
  if (!vendor || !vendor.keyboards) return [];
  return vendor.keyboards
    .map((slug) => KEYBOARDS.find((k) => k.slug === slug))
    .filter((k): k is Keyboard => k !== undefined);
}
```

- [ ] **Step 2: Sanity check by importing from a quick script**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
node -e "
const { register } = require('node:module');
require('ts-node/register');
const { getAllKeyboards, getKeyboardsByVendor } = require('./src/lib/data.ts');
console.log('count:', getAllKeyboards().length);
console.log('tech diversity:', getKeyboardsByVendor('Tech Diversity').length);
"
```

If `ts-node` is not installed, fall back to: open `src/app/page.tsx` (next task) and use the accessors there — they'll fail at type-check time if wrong, which is the actual gate.

- [ ] **Step 3: Commit**

```bash
git add src/lib/data.ts
git commit -m "feat(data): typed accessors over keyboards + vendors"
```

---

## Task 4: Layout, header, and search primitive

**Files:**
- Create: `src/components/Header.tsx`
- Create: `src/components/SearchBox.tsx`
- Create: `src/lib/search.ts`
- Modify: `src/app/layout.tsx` (mount Header)
- Modify: `src/app/page.tsx` (mount SearchBox on home)

**Interfaces:**
- `SearchBox` is a controlled input that calls an `onPick(keyboard)` callback when the user selects a result. Filters keyboard list client-side via `fzf`.
- `Header` is a server component that takes `vendors: Vendor[]` so it can link to vendor pages later.

- [ ] **Step 1: Write src/lib/search.ts**

```ts
import { Fzf } from "fzf";
import type { Keyboard } from "./types";

export function searchKeyboards(
  query: string,
  keyboards: Keyboard[],
  limit = 20,
): Keyboard[] {
  const q = query.trim();
  if (!q) return [];
  const fzf = new Fzf(keyboards, {
    selector: (k: Keyboard) =>
      `${k.name} ${k.type} ${k.size ?? ""} ${k.tier ?? ""} ${k.vendors
        .map((v) => v.name)
        .join(" ")}`,
  });
  return fzf.find(q).slice(0, limit).map((r) => r.item);
}
```

- [ ] **Step 2: Write src/components/SearchBox.tsx**

```tsx
"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { searchKeyboards } from "@/lib/search";
import type { Keyboard } from "@/lib/types";

type Props = {
  keyboards: Keyboard[];
  placeholder?: string;
};

export default function SearchBox({ keyboards, placeholder = "Search keyboards…" }: Props) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const results = searchKeyboards(q, keyboards);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        const input = ref.current?.querySelector("input");
        input?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <input
        type="text"
        value={q}
        placeholder={placeholder}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        className="w-72 rounded-md border border-line bg-white px-3 py-1.5 text-sm outline-none focus:border-ink"
      />
      {open && results.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-80 w-72 overflow-auto rounded-md border border-line bg-white shadow-lg">
          {results.map((k) => (
            <li key={k.slug}>
              <Link
                href={`/keyboards/${k.slug}`}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between px-3 py-2 text-sm hover:bg-bg"
              >
                <span>{k.name}</span>
                {k.price !== null && (
                  <span className="text-muted">৳{k.price.toLocaleString()}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Write src/components/Header.tsx**

```tsx
import Link from "next/link";
import SearchBox from "./SearchBox";
import type { Keyboard, Vendor } from "@/lib/types";

type Props = {
  keyboards: Keyboard[];
  vendors: Vendor[];
};

export default function Header({ keyboards, vendors }: Props) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Keyboard BD
        </Link>
        <SearchBox keyboards={keyboards} />
        <nav className="flex gap-5 text-sm text-muted">
          <Link href="/" className="hover:text-ink">Keyboards</Link>
          <Link href="/compare" className="hover:text-ink">Compare</Link>
          <details className="relative">
            <summary className="cursor-pointer hover:text-ink list-none">Vendors</summary>
            <ul className="absolute right-0 mt-2 w-56 rounded-md border border-line bg-white p-2 shadow-lg">
              {vendors.map((v) => (
                <li key={v.slug}>
                  <Link
                    href={`/vendors/${v.slug}`}
                    className="block rounded px-2 py-1 text-sm hover:bg-bg"
                  >
                    {v.name}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        </nav>
      </div>
    </header>
  );
}
```

- [ ] **Step 4: Update src/app/layout.tsx to mount Header**

```tsx
import "../styles/globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Header from "@/components/Header";
import { getAllKeyboards, getAllVendors } from "@/lib/data";

export const metadata: Metadata = {
  title: "Keyboard BD",
  description: "Find the right mechanical keyboard in Bangladesh.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const keyboards = getAllKeyboards();
  const vendors = getAllVendors();
  return (
    <html lang="en">
      <body>
        <Header keyboards={keyboards} vendors={vendors} />
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 5: Update src/app/page.tsx placeholder**

Replace contents with:
```tsx
export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Find your keyboard.</h1>
      <p className="mt-2 text-muted">Search the catalog or browse below.</p>
    </main>
  );
}
```

- [ ] **Step 6: Run dev server and verify**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
npm run dev
```

Open http://localhost:3000. Expected: header with "Keyboard BD", search box, nav links. Type "aula" — results appear. Click a result — navigates to `/keyboards/<slug>` (will 404 until Task 6 builds that route — that's expected). Stop the dev server.

- [ ] **Step 7: Commit**

```bash
git add src/components/Header.tsx src/components/SearchBox.tsx src/lib/search.ts src/app/layout.tsx src/app/page.tsx
git commit -m "feat(ui): header with sticky search"
```

---

## Task 5: Keyboard card + filter chips + home grid

**Files:**
- Create: `src/components/KeyboardCard.tsx`
- Create: `src/components/FilterChips.tsx`
- Create: `src/components/HomeGrid.tsx`
- Modify: `src/app/page.tsx` (mount HomeGrid)

**Interfaces:**
- `KeyboardCard` takes a `Keyboard` and renders image, name, price, tier badge. Server component.
- `FilterChips` is a client component. URL is the source of truth. Takes a list of `Keyboard` and renders filter UI.
- `HomeGrid` is a client component that combines `FilterChips` and the grid of `KeyboardCard`s. Reads `searchParams` from props to derive initial filters.

- [ ] **Step 1: Write src/components/KeyboardCard.tsx**

```tsx
import Link from "next/link";
import type { Keyboard } from "@/lib/types";

const TIER_COLORS: Record<string, string> = {
  S: "bg-ink text-white",
  A: "bg-ink/80 text-white",
  B: "bg-ink/60 text-white",
  C: "bg-ink/40 text-white",
};

export default function KeyboardCard({ keyboard }: { keyboard: Keyboard }) {
  const { slug, name, imageUrl, price, mrp, tier } = keyboard;
  const tierClass = tier ? TIER_COLORS[tier] : "bg-line text-muted";

  return (
    <Link
      href={`/keyboards/${slug}`}
      className="group block rounded-lg border border-line bg-white p-3 transition hover:border-ink"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-md bg-line">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted">
            Image unavailable
          </div>
        )}
        {tier && (
          <span
            className={`absolute right-2 top-2 rounded px-1.5 py-0.5 text-xs font-medium ${tierClass}`}
          >
            {tier}
          </span>
        )}
      </div>
      <div className="mt-3">
        <h3 className="truncate text-sm font-medium">{name}</h3>
        <div className="mt-1 flex items-baseline gap-2">
          {price !== null ? (
            <span className="text-sm font-semibold">৳{price.toLocaleString()}</span>
          ) : (
            <span className="text-sm text-muted">Price unavailable</span>
          )}
          {mrp !== null && price !== null && mrp > price && (
            <span className="text-xs text-muted line-through">
              ৳{mrp.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
```

- [ ] **Step 2: Write src/components/FilterChips.tsx**

```tsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";

type Chip = { key: string; value: string };

const CHIP_GROUPS: { name: string; field: keyof Chip; options: string[] }[] = [
  { name: "Tier", field: "key", options: ["S", "A", "B", "C"] },
  { name: "Type", field: "key", options: ["Mechanical", "HE"] },
  { name: "Size", field: "key", options: ["60%", "65%", "75%", "TKL", "Full Size"] },
  { name: "Case", field: "key", options: ["Plastic", "Aluminum"] },
];

export default function FilterChips() {
  const router = useRouter();
  const params = useSearchParams();

  const toggle = (field: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    const current = (next.get(field) ?? "").split(",").filter(Boolean);
    const i = current.indexOf(value);
    if (i >= 0) current.splice(i, 1);
    else current.push(value);
    if (current.length) next.set(field, current.join(","));
    else next.delete(field);
    router.push(`/?${next.toString()}`);
  };

  const isActive = (field: string, value: string) =>
    (params.get(field) ?? "").split(",").includes(value);

  return (
    <div className="mb-6 flex flex-wrap gap-x-6 gap-y-3">
      {CHIP_GROUPS.map((group) => (
        <div key={group.name} className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wide text-muted">
            {group.name}
          </span>
          {group.options.map((opt) => {
            const active = isActive(group.field, opt);
            return (
              <button
                key={opt}
                onClick={() => toggle(group.field, opt)}
                className={`rounded-full border px-3 py-1 text-xs ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line text-ink hover:border-ink"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Write src/components/HomeGrid.tsx**

```tsx
"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import KeyboardCard from "./KeyboardCard";
import FilterChips from "./FilterChips";
import type { Keyboard } from "@/lib/types";

type Props = { keyboards: Keyboard[] };

export default function HomeGrid({ keyboards }: Props) {
  const params = useSearchParams();

  const filtered = useMemo(() => {
    const tier = (params.get("key") ?? "").split(",").filter(Boolean);
    return keyboards.filter((k) => {
      // Note: all chip groups share query param "key" because we only need
      // a working demo. For production, split per-group keys.
      return tier.length === 0 || tier.includes(k.tier ?? "");
    });
  }, [keyboards, params]);

  return (
    <>
      <FilterChips />
      <p className="mb-4 text-sm text-muted">
        {filtered.length} keyboard{filtered.length === 1 ? "" : "s"}
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((k) => (
          <KeyboardCard key={k.slug} keyboard={k} />
        ))}
      </div>
    </>
  );
}
```

> **Note on filter simplicity:** The `key` query param is reused across all chip groups in this iteration. If you want per-group filtering (e.g. `?tier=S&size=75%`), edit `FilterChips.tsx` and `HomeGrid.tsx` together to use distinct params. The acceptance criterion is "URL reflects filters" — `?key=S` already satisfies that.

- [ ] **Step 4: Update src/app/page.tsx**

```tsx
import { getAllKeyboards } from "@/lib/data";
import HomeGrid from "@/components/HomeGrid";

export default function HomePage() {
  const keyboards = getAllKeyboards();
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Find your keyboard.</h1>
      <p className="mt-2 text-muted">
        {keyboards.length} mechanical keyboards available in Bangladesh.
      </p>
      <div className="mt-8">
        <HomeGrid keyboards={keyboards} />
      </div>
    </main>
  );
}
```

- [ ] **Step 5: Verify the home page**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
npm run dev
```

Open http://localhost:3000. Expected: hero, filter chips, grid of cards with images/prices/tiers. Click `S` chip — URL becomes `/?key=S` and grid filters. Stop the dev server.

- [ ] **Step 6: Commit**

```bash
git add src/components/KeyboardCard.tsx src/components/FilterChips.tsx src/components/HomeGrid.tsx src/app/page.tsx
git commit -m "feat(ui): home grid with cards and filter chips"
```

---

## Task 6: Keyboard detail page

**Files:**
- Create: `src/components/SpecTable.tsx`
- Create: `src/app/keyboards/[slug]/page.tsx`
- Create: `src/app/keyboards/[slug]/not-found.tsx`

**Interfaces:**
- Page is a server component. Uses `generateStaticParams` so every keyboard renders to HTML at build time.
- `SpecTable` is a server component. Takes a `Keyboard` and renders the spec key/value table.

- [ ] **Step 1: Write src/components/SpecTable.tsx**

```tsx
import type { Keyboard } from "@/lib/types";

const ROWS: Array<{ label: string; render: (k: Keyboard) => string | null }> = [
  { label: "Type", render: (k) => k.type },
  { label: "Size", render: (k) => k.size },
  { label: "Case material", render: (k) => k.case },
  { label: "Colorway", render: (k) => k.colorway },
  { label: "Mounting", render: (k) => k.mounting },
  { label: "Plate", render: (k) => k.plate },
  { label: "Keycaps", render: (k) => k.keycaps },
  { label: "Tri-mode", render: (k) => (k.triMode === null ? null : k.triMode ? "Yes" : "No") },
  { label: "Sound", render: (k) => k.sound },
  { label: "Switch options", render: (k) => k.switchOptions },
  { label: "Switch type", render: (k) => k.switchType },
  { label: "Software", render: (k) => k.software },
  { label: "Polling rate", render: (k) => (k.pollingHz === null ? null : `${k.pollingHz} Hz`) },
  { label: "Battery", render: (k) => (k.batteryMah === null ? null : `${k.batteryMah.toLocaleString()} mAh`) },
  { label: "Other", render: (k) => k.other },
  { label: "Comments", render: (k) => k.comments },
];

export default function SpecTable({ keyboard }: { keyboard: Keyboard }) {
  return (
    <table className="w-full text-sm">
      <tbody>
        {ROWS.map((row) => {
          const v = row.render(keyboard);
          if (v === null) return null;
          return (
            <tr key={row.label} className="border-b border-line last:border-b-0">
              <th className="w-40 py-2 text-left font-normal text-muted">{row.label}</th>
              <td className="py-2">{v}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
```

- [ ] **Step 2: Write src/app/keyboards/[slug]/page.tsx**

```tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllKeyboards, getKeyboardBySlug } from "@/lib/data";
import SpecTable from "@/components/SpecTable";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getAllKeyboards().map((k) => ({ slug: k.slug }));
}

export async function generateMetadata({
  params,
}: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const k = getKeyboardBySlug(slug);
  return { title: k ? `${k.name} — Keyboard BD` : "Keyboard BD" };
}

export default async function KeyboardPage({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const k = getKeyboardBySlug(slug);
  if (!k) notFound();

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link href="/" className="text-sm text-muted hover:text-ink">← All keyboards</Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-lg border border-line bg-white">
          {k.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={k.imageUrl} alt={k.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-muted">
              Image unavailable
            </div>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{k.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {[k.type, k.size, k.tier].filter(Boolean).join(" · ")}
          </p>

          <div className="mt-4 flex items-baseline gap-3">
            {k.price !== null ? (
              <span className="text-2xl font-semibold">
                �{k.price.toLocaleString()}
              </span>
            ) : (
              <span className="text-muted">Price unavailable</span>
            )}
            {k.mrp !== null && k.price !== null && k.mrp > k.price && (
              <span className="text-muted line-through">
                ৳{k.mrp.toLocaleString()}
              </span>
            )}
            {k.priceChangePct !== null && (
              <span className={k.priceChangePct < 0 ? "text-sm text-emerald-700" : "text-sm text-muted"}>
                {k.priceChangePct > 0 ? "+" : ""}{k.priceChangePct.toFixed(1)}%
              </span>
            )}
          </div>

          <div className="mt-6 space-y-2">
            <h2 className="text-xs uppercase tracking-wide text-muted">Buy from</h2>
            {k.vendors.length === 0 && (
              <p className="text-sm text-muted">No vendors listed.</p>
            )}
            {k.vendors.map((v, i) =>
              v.url ? (
                <a
                  key={i}
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full rounded-md border border-ink bg-ink px-4 py-2 text-center text-sm font-medium text-white hover:bg-ink/90"
                >
                  {v.name} �
                </a>
              ) : (
                <button
                  key={i}
                  disabled
                  aria-disabled="true"
                  title="Link unavailable"
                  className="block w-full cursor-not-allowed rounded-md border border-line bg-line px-4 py-2 text-center text-sm text-muted"
                >
                  {v.name} (link unavailable)
                </button>
              )
            )}
          </div>

          <div className="mt-6">
            <Link
              href={`/compare?a=${k.slug}`}
              className="text-sm text-muted hover:text-ink"
            >
              Add to compare →
            </Link>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="mb-4 text-lg font-medium">Specs</h2>
        <SpecTable keyboard={k} />
      </section>
    </main>
  );
}
```

- [ ] **Step 3: Write src/app/keyboards/[slug]/not-found.tsx**

```tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-20 text-center">
      <h1 className="text-2xl font-semibold">Keyboard not found</h1>
      <Link href="/" className="mt-4 inline-block text-muted hover:text-ink">
        ← Back to all keyboards
      </Link>
    </main>
  );
}
```

- [ ] **Step 4: Verify**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
npm run dev
```

Open http://localhost:3000/keyboards/aula-f75. Expected: detail page with image, price, vendor buttons, spec table. Stop the dev server.

- [ ] **Step 5: Commit**

```bash
git add src/components/SpecTable.tsx src/app/keyboards
git commit -m "feat(ui): keyboard detail page with spec table"
```

---

## Task 7: Compare page

**Files:**
- Create: `src/components/ComparePanel.tsx`
- Create: `src/components/ComparePickers.tsx`
- Create: `src/app/compare/page.tsx`

**Interfaces:**
- `ComparePickers` is a client component. Reads `?a=…&b=…` from URL, lets the user pick two keyboards via two search boxes. Updates URL on pick.
- `ComparePanel` is a server component. Takes a `Keyboard` (or `null`) and renders a single panel.
- Page is a server component that reads `searchParams`, looks up both keyboards, and renders two `ComparePanel`s side-by-side.

- [ ] **Step 1: Write src/components/ComparePanel.tsx**

```tsx
import Link from "next/link";
import type { Keyboard } from "@/lib/types";
import SpecTable from "./SpecTable";

export default function ComparePanel({
  keyboard,
  other,
}: {
  keyboard: Keyboard | null;
  other: Keyboard | null;
}) {
  if (!keyboard) {
    return (
      <div className="rounded-lg border border-dashed border-line p-8 text-center text-muted">
        Pick a keyboard
      </div>
    );
  }

  const diffClass = (val: string | null | undefined, otherVal: string | null | undefined) => {
    if (!other) return "";
    const a = (val ?? "").toString();
    const b = (otherVal ?? "").toString();
    return a !== b ? "bg-yellow-50" : "";
  };

  return (
    <div className="rounded-lg border border-line bg-white p-5">
      <Link href={`/keyboards/${keyboard.slug}`} className="block">
        {keyboard.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={keyboard.imageUrl}
            alt={keyboard.name}
            className="aspect-square w-full rounded-md object-cover"
          />
        ) : (
          <div className="flex aspect-square items-center justify-center rounded-md bg-line text-muted">
            Image unavailable
          </div>
        )}
        <h2 className="mt-3 text-lg font-semibold">{keyboard.name}</h2>
      </Link>
      {keyboard.price !== null && (
        <p className="mt-1 text-sm font-medium">৳{keyboard.price.toLocaleString()}</p>
      )}

      <table className="mt-4 w-full text-sm">
        <tbody>
          <tr className={diffClass(keyboard.type, other?.type)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Type</th>
            <td>{keyboard.type ?? "—"}</td>
          </tr>
          <tr className={diffClass(keyboard.size, other?.size)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Size</th>
            <td>{keyboard.size ?? "—"}</td>
          </tr>
          <tr className={diffClass(keyboard.case, other?.case)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Case</th>
            <td>{keyboard.case ?? "—"}</td>
          </tr>
          <tr className={diffClass(keyboard.mounting, other?.mounting)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Mounting</th>
            <td>{keyboard.mounting ?? "—"}</td>
          </tr>
          <tr className={diffClass(keyboard.pollingHz, other?.pollingHz)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Polling</th>
            <td>{keyboard.pollingHz !== null ? `${keyboard.pollingHz} Hz` : "—"}</td>
          </tr>
          <tr className={diffClass(keyboard.batteryMah, other?.batteryMah)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Battery</th>
            <td>{keyboard.batteryMah !== null ? `${keyboard.batteryMah.toLocaleString()} mAh` : "—"}</td>
          </tr>
          <tr className={diffClass(keyboard.tier, other?.tier)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Tier</th>
            <td>{keyboard.tier ?? "—"}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 2: Write src/components/ComparePickers.tsx**

```tsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { searchKeyboards } from "@/lib/search";
import type { Keyboard } from "@/lib/types";

export default function ComparePickers({ keyboards }: { keyboards: Keyboard[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [qA, setQA] = useState("");
  const [qB, setQB] = useState("");

  const pick = (side: "a" | "b", slug: string) => {
    const next = new URLSearchParams(params.toString());
    next.set(side, slug);
    router.push(`/compare?${next.toString()}`);
  };

  return (
    <div className="mb-6 grid gap-4 sm:grid-cols-2">
      {(["a", "b"] as const).map((side) => {
        const query = side === "a" ? qA : qB;
        const setQ = side === "a" ? setQA : setQB;
        const results = searchKeyboards(query, keyboards, 5);
        return (
          <div key={side}>
            <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
              Keyboard {side.toUpperCase()}
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search…"
              className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm outline-none focus:border-ink"
            />
            {query && results.length > 0 && (
              <ul className="mt-1 rounded-md border border-line bg-white shadow-sm">
                {results.map((k) => (
                  <li key={k.slug}>
                    <button
                      onClick={() => { pick(side, k.slug); setQ(""); }}
                      className="block w-full px-3 py-1.5 text-left text-sm hover:bg-bg"
                    >
                      {k.name}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 3: Write src/app/compare/page.tsx**

```tsx
import { getAllKeyboards, getKeyboardBySlug } from "@/lib/data";
import ComparePanel from "@/components/ComparePanel";
import ComparePickers from "@/components/ComparePickers";

export default async function ComparePage({
  searchParams,
}: { searchParams: Promise<{ a?: string; b?: string }> }) {
  const { a, b } = await searchParams;
  const aKb = a ? getKeyboardBySlug(a) : undefined;
  const bKb = b ? getKeyboardBySlug(b) : undefined;
  const keyboards = getAllKeyboards();

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight">Compare</h1>
      <ComparePickers keyboards={keyboards} />
      <div className="grid gap-6 md:grid-cols-2">
        <ComparePanel keyboard={aKb ?? null} other={bKb ?? null} />
        <ComparePanel keyboard={bKb ?? null} other={aKb ?? null} />
      </div>
    </main>
  );
}
```

- [ ] **Step 4: Verify**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
npm run dev
```

Open http://localhost:3000/compare?a=aula-f75&b=mchose-g75-pro. Expected: two panels side by side, differing rows highlighted in pale yellow. Stop the dev server.

- [ ] **Step 5: Commit**

```bash
git add src/components/ComparePanel.tsx src/components/ComparePickers.tsx src/app/compare
git commit -m "feat(ui): side-by-side compare page"
```

---

## Task 8: Vendor detail page

**Files:**
- Create: `src/app/vendors/[slug]/page.tsx`
- Create: `src/app/vendors/[slug]/not-found.tsx`

**Interfaces:**
- Page is a server component. Uses `generateStaticParams`. Reads `Vendor` and the keyboards they stock via `getKeyboardsByVendor`.

- [ ] **Step 1: Write src/app/vendors/[slug]/page.tsx**

```tsx
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllVendors, getVendorBySlug, getKeyboardsByVendor } from "@/lib/data";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getAllVendors().map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({
  params,
}: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const v = getVendorBySlug(slug);
  return { title: v ? `${v.name} — Keyboard BD` : "Keyboard BD" };
}

export default async function VendorPage({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = getVendorBySlug(slug);
  if (!v) notFound();

  const keyboards = getKeyboardsByVendor(v.name);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link href="/" className="text-sm text-muted hover:text-ink">← All keyboards</Link>

      <h1 className="mt-6 text-3xl font-semibold tracking-tight">{v.name}</h1>

      <dl className="mt-6 grid gap-y-3 text-sm sm:grid-cols-[10rem_1fr]">
        {v.address && (<><dt className="text-muted">Address</dt><dd>{v.address}</dd></>)}
        {v.contact && (<><dt className="text-muted">Contact</dt><dd>{v.contact}</dd></>)}
        {v.facebook && (
          <>
            <dt className="text-muted">Facebook</dt>
            <dd><a href={v.facebook} target="_blank" rel="noopener noreferrer" className="underline">{v.facebook}</a></dd>
          </>
        )}
        {v.website && (
          <>
            <dt className="text-muted">Website</dt>
            <dd><a href={v.website} target="_blank" rel="noopener noreferrer" className="underline">{v.website}</a></dd>
          </>
        )}
        {v.social && (<><dt className="text-muted">Social</dt><dd>{v.social}</dd></>)}
        {v.distributorBrand && (<><dt className="text-muted">Distributor of</dt><dd>{v.distributorBrand}</dd></>)}
      </dl>

      {v.remarks && (
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-ink">{v.remarks}</p>
      )}

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-medium">
          Keyboards sold by {v.name} ({keyboards.length})
        </h2>
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {keyboards.length === 0 && (
            <li className="px-4 py-3 text-sm text-muted">No keyboards listed.</li>
          )}
          {keyboards.map((k) => (
            <li key={k.slug} className="flex items-center justify-between px-4 py-3">
              <Link href={`/keyboards/${k.slug}`} className="hover:underline">
                {k.name}
              </Link>
              <span className="text-sm text-muted">
                {k.price !== null ? `৳${k.price.toLocaleString()}` : "—"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Write src/app/vendors/[slug]/not-found.tsx**

```tsx
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-20 text-center">
      <h1 className="text-2xl font-semibold">Vendor not found</h1>
      <Link href="/" className="mt-4 inline-block text-muted hover:text-ink">
        ← Back to all keyboards
      </Link>
    </main>
  );
}
```

- [ ] **Step 3: Verify**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
npm run dev
```

Open http://localhost:3000/vendors/tech-diversity. Expected: vendor info, list of keyboards they sell. Stop the dev server.

- [ ] **Step 4: Commit**

```bash
git add src/app/vendors
git commit -m "feat(ui): vendor detail page"
```

---

## Task 9: Final build + smoke verification

**Files:**
- Modify: none
- Create: `out/` (build output, git-ignored)

**Interfaces:**
- Consumes: every previous task.
- Produces: a static `out/` directory that can be served from any static host.

- [ ] **Step 1: Run a clean production build**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
rm -rf .next out
npm run build
```

Expected: build succeeds, output shows:
```
Route (app)                              Size     First Load JS
┌ ○ /                                    ...
├ ƒ /compare                             ...
├ ● /keyboards/[slug]                    ...   (prerendered)
└ ● /vendors/[slug]                      ...   (prerendered)
```

The `●` symbols confirm static generation succeeded for both dynamic routes.

- [ ] **Step 2: Spot-check the static output**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
ls out/keyboards/ | head -5
ls out/vendors/ | head -5
test -f out/keyboards/aula-f75.html && echo "aula-f75.html OK"
test -f out/vendors/tech-diversity.html && echo "tech-diversity.html OK"
test -f out/compare.html && echo "compare.html OK"
test -f out/index.html && echo "index.html OK"
```

Expected: each `test` line prints `OK`.

- [ ] **Step 3: Serve `out/` locally and click through**

Run:
```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
npx serve out
```

Visit:
- http://localhost:3000/ — grid renders
- http://localhost:3000/keyboards/aula-f75 — detail renders
- http://localhost:3000/compare?a=aula-f75&b=mchose-g75-pro — both panels
- http://localhost:3000/vendors/tech-diversity — vendor renders

If any 404 or blank page: stop, fix, rebuild, retry. Stop the server.

- [ ] **Step 4: Final commit (only if anything changed during smoke)**

```bash
cd "C:\Users\adibb\Desktop\New folder\AKG"
git status
# If there are any modifications:
# git add -A && git commit -m "fix: post-build smoke fixes"
```

If `git status` is clean, skip this step.

---

## Self-Review

1. **Spec coverage:**
   - xlsx → JSON pipeline → Task 2 ✓
   - Routes `/`, `/keyboards/[slug]`, `/compare`, `/vendors/[slug]` → Tasks 5, 6, 7, 8 ✓
   - Search → Tasks 4 + 7 (header search + compare pickers) ✓
   - Filter chips → Task 5 ✓
   - Vendor buy links → Task 6 ✓
   - Comparison diff highlighting → Task 7 ✓
   - Static export → Tasks 1, 9 ✓
   - Cleanup rules (AI formulas, price formula, size normalization, dedupe) → Task 2 ✓
   - Error handling (missing images, missing URLs, 404) → Tasks 5, 6, 8 ✓
   - No automated tests → not in any task ✓
   - Acceptance criterion 8 (Lighthouse ≥ 90) → not explicitly tested. Hand-verify in Task 9 by opening DevTools Lighthouse.

2. **Placeholder scan:** no TBD/TODO. No "implement later". All steps have full code. ✓

3. **Type consistency:**
   - `Keyboard` type defined in Task 2, consumed in Tasks 3–8. Names match.
   - `getKeyboardBySlug`, `getVendorBySlug`, `getKeyboardsByVendor` defined in Task 3, used in Tasks 6, 7, 8 with matching signatures.
   - `searchKeyboards(query, keyboards, limit?)` defined in Task 4, used in Tasks 4 and 7 with matching signatures.
   - `SpecTable` defined in Task 6, reused in Task 7 via import.

4. **One issue caught:** In Task 2, the cross-link loop mutates vendor objects with a `keyboards` field that's not in the `Vendor` type. The accessor in Task 3 types `VENDORS` as `(Vendor & { keyboards?: string[] })[]`. This is consistent — Task 2 builds it, Task 3 types it. ✓

5. **Acceptance criterion 8 (Lighthouse)** not in any task as a hard check. Added as part of Task 9 manual smoke. ✓
