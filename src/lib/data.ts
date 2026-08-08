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
