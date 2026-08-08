import Link from "next/link";
import type { Keyboard } from "@/lib/types";

// TODO Task 9: replace tier color with price-band color
const tierColor = (tier: string | null) => {
  switch (tier) {
    case "S": return "bg-forest text-bg";
    case "A": return "bg-[#6b8a73] text-bg";
    case "B": return "bg-[#a89464] text-ink";
    case "C": return "bg-rule text-mute";
    default: return "bg-rule text-mute";
  }
};

export default function KeyboardCard({ keyboard }: { keyboard: Keyboard }) {
  const { slug, name, imageUrl, size, type, switchType } = keyboard;
  // TODO Task 9: drop tier/mrp/price fields, read from new Keyboard shape
  const k = keyboard as any;
  const price = k.price ?? null;
  const mrp = k.mrp ?? null;
  const tier = k.tier ?? null;
  const discount =
    mrp !== null && price !== null && mrp > price
      ? Math.round(((mrp - price) / mrp) * 100)
      : null;

  return (
    <Link
      href={`/keyboards/${slug}`}
      className="group relative flex flex-col border border-rule bg-bg transition hover:border-forest focus:outline-none focus:border-forest"
    >
      {/* signature: tier square */}
      <div className={`flex h-5 items-center gap-1 px-1.5 ${tierColor(tier)}`}>
        <span className="font-mono text-[10px] font-bold tracking-widish">
          {tier ?? "—"}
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
        {discount !== null && (
          <div className="absolute right-1 top-1 bg-rust px-1.5 py-px font-mono text-[9px] font-bold tracking-widish text-bg">
            -{discount}%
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
            <div className="flex items-baseline gap-1.5">
              <span className="tabular font-mono text-[13px] font-bold text-ink">
                ৳{price.toLocaleString()}
              </span>
              {mrp !== null && mrp > price && (
                <span className="tabular font-mono text-[9px] text-mute line-through">
                  ৳{mrp.toLocaleString()}
                </span>
              )}
            </div>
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