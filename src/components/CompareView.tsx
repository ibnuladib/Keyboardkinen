"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect, Suspense } from "react";
import { searchKeyboards } from "@/lib/search";
import ComparePanel from "./ComparePanel";
import type { Keyboard } from "@/lib/types";

export default function CompareView({ keyboards }: { keyboards: Keyboard[] }) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <CompareViewInner keyboards={keyboards} />
    </Suspense>
  );
}

function CompareViewInner({ keyboards }: { keyboards: Keyboard[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const slugA = params.get("a");
  const slugB = params.get("b");
  const a = slugA ? keyboards.find((k) => k.slug === slugA) ?? null : null;
  const b = slugB ? keyboards.find((k) => k.slug === slugB) ?? null : null;

  const [qA, setQA] = useState("");
  const [qB, setQB] = useState("");

  const pick = (side: "a" | "b", slug: string) => {
    const next = new URLSearchParams(params.toString());
    next.set(side, slug);
    router.push(`/compare?${next.toString()}`);
    if (side === "a") setQA("");
    else setQB("");
  };

  return (
    <>
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        {(["a", "b"] as const).map((side) => {
          const query = side === "a" ? qA : qB;
          const setQ = side === "a" ? setQA : setQB;
          const results = searchKeyboards(query, keyboards, 5);
          const current = side === "a" ? a : b;
          return (
            <div key={side}>
              <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
                Keyboard {side.toUpperCase()} {current && `· ${current.name}`}
              </label>
              <input
                type="text"
                value={query}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search…"
                className="w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-ink"
              />
              {query && results.length > 0 && (
                <ul className="mt-1 rounded-md border border-line bg-white shadow-sm">
                  {results.map((k) => (
                    <li key={k.slug}>
                      <button
                        onClick={() => pick(side, k.slug)}
                        className="block w-full px-3 py-1.5 text-left text-sm text-ink hover:bg-bg"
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
      <div className="grid gap-6 md:grid-cols-2">
        <ComparePanel keyboard={a} other={b} />
        <ComparePanel keyboard={b} other={a} />
      </div>
    </>
  );
}