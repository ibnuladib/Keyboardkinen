import { getAllKeyboards } from "@/lib/data";
import HomeGrid from "@/components/HomeGrid";

export default function HomePage() {
  const keyboards = getAllKeyboards();
  const bands = [
    { k: "budget", label: "under 5K" },
    { k: "mid", label: "5K–12K" },
    { k: "premium", label: "12K+" },
    { k: "—", label: "no price" },
  ];

  // Quick count per band for the legend.
  const counts: Record<string, number> = {};
  for (const k of keyboards) {
    const key = k.priceBand ?? "—";
    counts[key] = (counts[key] ?? 0) + 1;
  }

  const withPrice = keyboards.filter((k) => k.vendors.some((v) => v.price !== null)).length;
  const staleCount = keyboards.filter((k) => {
    if (!k.lastVerified) return true;
    const age = (Date.now() - new Date(k.lastVerified).getTime()) / 86_400_000;
    return age > 14;
  }).length;

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-5">
      <section className="border-t border-forest pt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-slab text-[26px] font-bold leading-tight text-ink">
            which board <span className="text-forest">belongs</span> on your desk?
          </h1>
          <div className="font-mono text-[10px] tracking-widish text-mute">
            <span>n={keyboards.length}</span> ·{" "}
            <span className="text-forest">{withPrice} priced</span> ·{" "}
            <span className="text-rust">{staleCount} stale</span>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-4 border border-rule">
          {bands.map((b, i) => (
            <div
              key={b.k}
              className={`flex items-baseline gap-1.5 px-2 py-1 ${i < 3 ? "border-r border-rule" : ""}`}
            >
              <span
                className={`inline-block h-2.5 w-2.5 ${
                  b.k === "budget" ? "bg-[#6b8a73] dark:bg-[#8aa591]"
                    : b.k === "mid" ? "bg-forest"
                    : b.k === "premium" ? "bg-[#a85d3a] dark:bg-[#d6845e]"
                    : "bg-rule"
                }`}
              />
              <span className="font-mono text-[11px] font-bold text-ink">{b.k}</span>
              <span className="font-mono text-[10px] tracking-widish text-mute">
                {b.label}
              </span>
              <span className="ml-auto tabular font-mono text-[10px] text-mute">
                n={counts[b.k] ?? 0}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4">
        <HomeGrid keyboards={keyboards} />
      </section>
    </div>
  );
}