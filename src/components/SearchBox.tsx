"use client";

import { useState } from "react";
import Link from "next/link";
import { searchKeyboards } from "@/lib/search";
import type { Keyboard } from "@/lib/types";

type Props = {
  keyboards: Keyboard[];
  placeholder?: string;
};

// Lowest current vendor price (scraped) for a keyboard.
function lowestPrice(k: Keyboard): number | null {
  let lo: number | null = null;
  for (const v of k.vendors) {
    if (typeof v.price !== "number") continue;
    if (lo === null || v.price < lo) lo = v.price;
  }
  return lo;
}

export default function SearchBox({ keyboards, placeholder = "// search" }: Props) {
  const [q, setQ] = useState("");
  const results = searchKeyboards(q, keyboards);
  const open = q.length > 0;

  return (
    <div className="relative">
      <input
        type="text"
        value={q}
        placeholder={placeholder}
        onChange={(e) => setQ(e.target.value)}
        className="w-full border-b border-rule bg-transparent px-1 py-1 font-mono text-[11px] text-ink placeholder:text-mute focus:border-forest focus:outline-none"
      />
      {open && results.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-30 mt-1 max-h-72 overflow-auto border border-rule bg-bg">
          {results.map((k) => {
            const p = lowestPrice(k);
            return (
              <li key={k.slug}>
                <Link
                  href={`/keyboards/${k.slug}`}
                  className="flex items-baseline justify-between gap-2 px-2 py-1 font-mono text-[11px] text-ink hover:bg-rule"
                >
                  <span>{k.name}</span>
                  {p !== null && (
                    <span className="tabular text-mute">৳{p.toLocaleString()}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}