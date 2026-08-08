"use client";

import { Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import KeyboardCard from "./KeyboardCard";
import FilterChips from "./FilterChips";
import type { Keyboard } from "@/lib/types";

type Props = { keyboards: Keyboard[] };

export default function HomeGrid({ keyboards }: Props) {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <HomeGridInner keyboards={keyboards} />
    </Suspense>
  );
}

function HomeGridInner({ keyboards }: Props) {
  const params = useSearchParams();

  const filtered = useMemo(() => {
    const tier = (params.get("tier") ?? "").split(",").filter(Boolean);
    const type = (params.get("type") ?? "").split(",").filter(Boolean);
    const size = (params.get("size") ?? "").split(",").filter(Boolean);
    const cs = (params.get("case") ?? "").split(",").filter(Boolean);
    return keyboards.filter((k) => {
      if (tier.length && !tier.includes(k.tier ?? "")) return false;
      if (type.length && !type.includes(k.type ?? "")) return false;
      if (size.length && !size.includes(k.size ?? "")) return false;
      if (cs.length && !cs.includes(k.case ?? "")) return false;
      return true;
    });
  }, [keyboards, params]);

  return (
    <>
      <FilterChips />
      <p className="mb-4 text-sm text-muted">
        {filtered.length} keyboard{filtered.length === 1 ? "" : "s"}
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((k) => (
          <KeyboardCard key={k.slug} keyboard={k} />
        ))}
      </div>
    </>
  );
}