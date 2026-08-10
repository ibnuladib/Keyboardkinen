"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { parseList } from "@/lib/search";

const CHIP_GROUPS: { name: string; param: string; options: string[] }[] = [
  { name: "band", param: "band", options: ["budget", "mid", "premium"] },
  { name: "type", param: "type", options: ["Mechanical", "HE"] },
  { name: "size", param: "size", options: ["60%", "65%", "75%", "TKL", "Full Size"] },
  { name: "case", param: "case", options: ["Plastic", "Aluminum"] },
];

export default function FilterChips() {
  return (
    <Suspense fallback={<div className="h-5" />}>
      <FilterChipsInner />
    </Suspense>
  );
}

function FilterChipsInner() {
  const router = useRouter();
  const params = useSearchParams();

  const toggle = (param: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    const current = parseList(next, param);
    const i = current.indexOf(value);
    if (i >= 0) current.splice(i, 1);
    else current.push(value);
    if (current.length) next.set(param, current.join(","));
    else next.delete(param);
    router.push(`/?${next.toString()}`);
  };

  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono text-[11px] tracking-widish">
      <span className="text-mute">filter::</span>
      {CHIP_GROUPS.map((group) => {
        const active = parseList(params, group.param);
        return (
          <div key={group.name} className="flex items-baseline gap-1">
            {group.options.map((opt) => {
              const isActive = active.includes(opt);
              return (
                <button
                  key={opt}
                  onClick={() => toggle(group.param, opt)}
                  className={`border px-1.5 py-px transition ${
                    isActive
                      ? "border-forest bg-forest text-bg"
                      : "border-rule text-mute hover:border-forest hover:text-forest"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
            <span className="ml-1 text-rule">|</span>
          </div>
        );
      })}
    </div>
  );
}