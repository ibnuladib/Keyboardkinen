import { getAllKeyboards } from "@/lib/data";
import CompareView from "@/components/CompareView";

export default function ComparePage() {
  const keyboards = getAllKeyboards();
  return (
    <div className="mx-auto max-w-[1100px] px-5 py-5">
      <div className="border-t border-forest pt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-slab text-[26px] font-bold leading-tight text-ink">
            compare <span className="text-forest">two boards</span>
          </h1>
          <span className="tabular font-mono text-[10px] tracking-widish text-mute">
            n={keyboards.length}
          </span>
        </div>
        <p className="mt-1 max-w-xl font-sans text-[12px] text-mute">
          Pick two boards. Diff'd fields highlighted in rust.
        </p>
      </div>
      <div className="mt-4">
        <CompareView keyboards={keyboards} />
      </div>
    </div>
  );
}