"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { searchKeyboards } from "@/lib/search";
import ComparePanel from "./ComparePanel";
import type { Keyboard } from "@/lib/types";

type Side = "a" | "b";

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
  const find = (slug: string | null) => (slug ? keyboards.find((k) => k.slug === slug) ?? null : null);
  const sides: Record<Side, Keyboard | null> = {
    a: find(params.get("a")),
    b: find(params.get("b")),
  };
  const [queries, setQueries] = useState<Record<Side, string>>({ a: "", b: "" });

  const pick = (side: Side, slug: string) => {
    const next = new URLSearchParams(params.toString());
    next.set(side, slug);
    setQueries((q) => ({ ...q, [side]: "" }));
    router.push(`/compare?${next.toString()}`);
  };

  return (
    <>
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        {(Object.keys(sides) as Side[]).map((side) => {
          const query = queries[side];
          const results = searchKeyboards(query, keyboards, 5);
          const current = sides[side];
          return (
            <div key={side}>
              <label className="mb-1 block text-xs uppercase tracking-wide text-muted">
                Keyboard {side.toUpperCase()} {current && `· ${current.name}`}
              </label>
              <input
                type="text"
                value={query}
                onChange={(e) => setQueries((q) => ({ ...q, [side]: e.target.value }))}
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
        <ComparePanel keyboard={sides.a} other={sides.b} />
        <ComparePanel keyboard={sides.b} other={sides.a} />
      </div>
    </>
  );
}