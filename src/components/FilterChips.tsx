"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const CHIP_GROUPS: { name: string; param: string; options: string[] }[] = [
  { name: "Tier", param: "tier", options: ["S", "A", "B", "C"] },
  { name: "Type", param: "type", options: ["Mechanical", "HE"] },
  { name: "Size", param: "size", options: ["60%", "65%", "75%", "TKL", "Full Size"] },
  { name: "Case", param: "case", options: ["Plastic", "Aluminum"] },
];

export default function FilterChips() {
  return (
    <Suspense fallback={<div className="mb-6 h-9" />}>
      <FilterChipsInner />
    </Suspense>
  );
}

function FilterChipsInner() {
  const router = useRouter();
  const params = useSearchParams();

  const toggle = (param: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    const current = (next.get(param) ?? "").split(",").filter(Boolean);
    const i = current.indexOf(value);
    if (i >= 0) current.splice(i, 1);
    else current.push(value);
    if (current.length) next.set(param, current.join(","));
    else next.delete(param);
    router.push(`/?${next.toString()}`);
  };

  const isActive = (param: string, value: string) =>
    (params.get(param) ?? "").split(",").includes(value);

  return (
    <div className="mb-6 flex flex-wrap gap-x-6 gap-y-3">
      {CHIP_GROUPS.map((group) => (
        <div key={group.name} className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wide text-muted">
            {group.name}
          </span>
          {group.options.map((opt) => {
            const active = isActive(group.param, opt);
            return (
              <button
                key={opt}
                onClick={() => toggle(group.param, opt)}
                className={`rounded-full border px-3 py-1 text-xs ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line text-ink hover:border-ink"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
