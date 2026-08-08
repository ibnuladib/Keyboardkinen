import { Fzf } from "fzf";
import type { Keyboard } from "./types";

export function parseList(p: URLSearchParams, key: string): string[] {
  return (p.get(key) ?? "").split(",").filter(Boolean);
}

export function searchKeyboards(
  query: string,
  keyboards: Keyboard[],
  limit = 20,
): Keyboard[] {
  const q = query.trim();
  if (!q) return [];
  const fzf = new Fzf(keyboards, {
    selector: (k: Keyboard) =>
      // TODO Task 9: drop tier from search selector (no longer on Keyboard)
      `${k.name} ${k.type} ${k.size ?? ""} ${(k as any).tier ?? ""} ${k.vendors
        .map((v) => v.name)
        .join(" ")}`,
  });
  return fzf.find(q).slice(0, limit).map((r) => r.item);
}