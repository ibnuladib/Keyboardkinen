import xlsx from "xlsx";
const { readFile, utils } = xlsx;
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const XLSX_PATH = resolve(ROOT, "AKG X SamBoga Keyboard Tier List and Pricing (1).xlsx");
const OUT_DIR = resolve(ROOT, "data");

if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

const wb = readFile(XLSX_PATH);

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
const rowsK = utils.sheet_to_json(wsK, { header: 1, defval: null });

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
const rowsV = utils.sheet_to_json(wsV, { header: 1, defval: null });

const vendors = [];
const seenVendorSlugs = new Set();

for (let i = 3; i < rowsV.length; i++) {
  const r = rowsV[i];
  const name = cleanCell(r[0]); // col A (vendor sheet uses col A for name)
  if (!name) continue;

  const baseSlug = slugify(name);
  let slug = baseSlug || `vendor-${i}`;
  let n = 1;
  while (seenVendorSlugs.has(slug)) slug = `${baseSlug}-${++n}`;
  seenVendorSlugs.add(slug);

  vendors.push({
    slug,
    name,
    address: cleanCell(r[1]),
    contact: cleanCell(r[2]),
    facebook: cleanCell(r[3]),
    website: cleanCell(r[7]),
    social: cleanCell(r[8]),
    hasPhysicalStore: cleanCell(r[9]),
    importsCustom: cleanCell(r[10]),
    distributorBrand: cleanCell(r[11]),
    remarks: cleanCell(r[19]),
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
