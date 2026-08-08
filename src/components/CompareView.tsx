"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { searchKeyboards } from "@/lib/search";
import ComparePanel from "./ComparePanel";
import type { Keyboard } from "@/lib/types";

type Side = "a" | "b";

export default function CompareView({ keyboards }: { keyboards: Keyboard[] }) {
  return (
    <Suspense fallback={<p className="font-mono text-[11px] tracking-widish text-mute">loading //</p>}>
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
      <div className="mb-3 grid gap-2 md:grid-cols-2">
        {(Object.keys(sides) as Side[]).map((side) => {
          const query = queries[side];
          const results = searchKeyboards(query, keyboards, 5);
          const current = sides[side];
          return (
            <div key={side} className="border border-rule bg-bg p-2">
              <label className="mb-1 block font-mono text-[10px] tracking-widish text-mute">
                <span className="text-forest">[{side.toUpperCase()}]</span>{" "}
                {current ? current.name : "// empty"}
              </label>
              <input
                type="text"
                value={query}
                onChange={(e) => setQueries((q) => ({ ...q, [side]: e.target.value }))}
                placeholder="// search"
                className="w-full border-b border-rule bg-transparent px-1 py-1 font-mono text-[11px] text-ink placeholder:text-mute focus:border-forest focus:outline-none"
              />
              {query && results.length > 0 && (
                <ul className="mt-1 border border-rule bg-bg">
                  {results.map((k) => (
                    <li key={k.slug}>
                      <button
                        onClick={() => pick(side, k.slug)}
                        className="block w-full px-2 py-1 text-left font-mono text-[11px] text-ink hover:bg-rule"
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
      <div className="grid gap-3 md:grid-cols-2">
        <ComparePanel keyboard={sides.a} other={sides.b} />
        <ComparePanel keyboard={sides.b} other={sides.a} />
      </div>
    </>
  );
}