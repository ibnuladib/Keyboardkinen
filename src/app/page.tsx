import { getAllKeyboards } from "@/lib/data";
import HomeGrid from "@/components/HomeGrid";

export default function HomePage() {
  const keyboards = getAllKeyboards();
  const tiers = [
    { t: "S", label: "daily carry" },
    { t: "A", label: "strong pick" },
    { t: "B", label: "worth it" },
    { t: "C", label: "compromise" },
  ];

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-5">
      <section className="border-t border-forest pt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="font-slab text-[26px] font-bold leading-tight text-ink">
            which board <span className="text-forest">belongs</span> on your desk?
          </h1>
          <div className="font-mono text-[10px] tracking-widish text-mute">
            <span>n={keyboards.length}</span> · <span className="text-forest">curated</span> · <span className="text-rust">৳BDT</span>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-4 border border-rule">
          {tiers.map((tier, i) => (
            <div
              key={tier.t}
              className={`flex items-baseline gap-1.5 px-2 py-1 ${i < 3 ? "border-r border-rule" : ""}`}
            >
              <span className="inline-block h-2.5 w-2.5 bg-forest" />
              <span className="font-mono text-[11px] font-bold text-ink">{tier.t}</span>
              <span className="font-mono text-[10px] tracking-widish text-mute">
                {tier.label}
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