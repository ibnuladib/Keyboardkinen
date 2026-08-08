"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import KeyboardCard from "./KeyboardCard";
import FilterChips from "./FilterChips";
import { parseList } from "@/lib/search";
import type { Keyboard } from "@/lib/types";

type Props = { keyboards: Keyboard[] };

export default function HomeGrid({ keyboards }: Props) {
  return (
    <Suspense fallback={<p className="font-mono text-[11px] tracking-widish text-mute">loading //</p>}>
      <HomeGridInner keyboards={keyboards} />
    </Suspense>
  );
}

function HomeGridInner({ keyboards }: Props) {
  const params = useSearchParams();

  const filtered = useMemo(() => {
    const tier = parseList(params, "tier");
    // TODO Task 9: replace tier filter with band filter (price band)
    const type = parseList(params, "type");
    const size = parseList(params, "size");
    const cs = parseList(params, "case");
    return keyboards.filter((k) => {
      if (tier.length && !(k as any).tier || !tier.includes((k as any).tier ?? "")) return false;
      if (type.length && !type.includes(k.type ?? "")) return false;
      if (size.length && !size.includes(k.size ?? "")) return false;
      if (cs.length && !cs.includes(k.case ?? "")) return false;
      return true;
    });
  }, [keyboards, params]);

  return (
    <>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-1.5">
        <FilterChips />
        <div className="tabular font-mono text-[10px] tracking-widish text-mute">
          {filtered.length} / {keyboards.length}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-4">
        {filtered.map((k) => (
          <KeyboardCard key={k.slug} keyboard={k} />
        ))}
      </div>
    </>
  );
}