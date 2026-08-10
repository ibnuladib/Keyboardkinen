import Link from "next/link";
import type { Keyboard } from "@/lib/types";

// Lowest current vendor price (scraped) for this keyboard.
function lowestPrice(k: Keyboard): number | null {
  let lo: number | null = null;
  for (const v of k.vendors) {
    if (typeof v.price !== "number") continue;
    if (lo === null || v.price < lo) lo = v.price;
  }
  return lo;
}

const bandColor = (band: Keyboard["priceBand"]) => {
  switch (band) {
    case "budget": return "bg-[#6b8a73] dark:bg-[#8aa591] text-bg";
    case "mid": return "bg-forest text-bg";
    case "premium": return "bg-[#a85d3a] dark:bg-[#d6845e] text-bg";
    default: return "bg-rule text-mute";
  }
};

const bandLabel = (band: Keyboard["priceBand"]) => {
  switch (band) {
    case "budget": return "budget";
    case "mid": return "mid";
    case "premium": return "premium";
    default: return "—";
  }
};

export default function KeyboardCard({ keyboard }: { keyboard: Keyboard }) {
  const { slug, name, imageUrl, size, type, switchType, priceBand } = keyboard;
  const price = lowestPrice(keyboard);

  return (
    <Link
      href={`/keyboards/${slug}`}
      className="group relative flex flex-col border border-rule bg-bg transition hover:border-forest focus:outline-none focus:border-forest"
    >
      {/* signature: price-band pill */}
      <div className={`flex h-5 items-center gap-1 px-1.5 ${bandColor(priceBand)}`}>
        <span className="font-mono text-[10px] font-bold tracking-widish">
          {bandLabel(priceBand)}
        </span>
        <span className="font-mono text-[9px] tracking-widish opacity-80">
          · {size ?? "—"}
        </span>
      </div>

      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-rule bg-rule/40">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="h-full w-full object-cover transition group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-mono text-[10px] tracking-widish text-mute">
            no_img
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between px-2 py-1.5">
        <div>
          <div className="font-mono text-[9px] tracking-widish text-mute">
            {type ?? "—"}{switchType ? ` · ${switchType}` : ""}
          </div>
          <h3 className="mt-0.5 font-sans text-[12px] font-bold leading-tight text-ink group-hover:text-forest">
            {name}
          </h3>
        </div>
        <div className="mt-1 flex items-baseline justify-between">
          {price !== null ? (
            <span className="tabular font-mono text-[13px] font-bold text-ink">
              ৳{price.toLocaleString()}
            </span>
          ) : (
            <span className="font-mono text-[10px] tracking-widish text-mute">n/a</span>
          )}
          <span className="font-mono text-[10px] tracking-widish text-mute group-hover:text-forest">
            →
          </span>
        </div>
      </div>
    </Link>
  );
}
