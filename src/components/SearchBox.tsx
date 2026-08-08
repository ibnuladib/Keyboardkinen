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
        className="w-72 rounded-md border border-line bg-white px-3 py-1.5 text-sm text-ink outline-none focus:border-ink"
      />
      {open && results.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-80 w-72 overflow-auto rounded-md border border-line bg-white shadow-lg">
          {results.map((k) => (
            <li key={k.slug}>
              <Link
                href={`/keyboards/${k.slug}`}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between px-3 py-2 text-sm text-ink hover:bg-bg"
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
