"use client";

import { useState } from "react";
import Link from "next/link";
import { searchKeyboards } from "@/lib/search";
import type { Keyboard } from "@/lib/types";

type Props = {
  keyboards: Keyboard[];
  placeholder?: string;
};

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
          {results.map((k) => (
            <li key={k.slug}>
              <Link
                href={`/keyboards/${k.slug}`}
                className="flex items-baseline justify-between gap-2 px-2 py-1 font-mono text-[11px] text-ink hover:bg-rule"
              >
                <span>{k.name}</span>
                {/* TODO Task 9: drop price, use vendor price */}
                {(k as any).price != null && (
                  <span className="tabular text-mute">৳{(k as any).price.toLocaleString()}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}