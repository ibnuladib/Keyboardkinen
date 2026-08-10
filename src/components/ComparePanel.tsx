import Link from "next/link";
import type { Keyboard } from "@/lib/types";

// Lowest vendor price for this keyboard.
function lowestPrice(k: Keyboard): number | null {
  let lo: number | null = null;
  for (const v of k.vendors) {
    if (typeof v.price !== "number") continue;
    if (lo === null || v.price < lo) lo = v.price;
  }
  return lo;
}

export default function ComparePanel({
  keyboard,
  other,
}: {
  keyboard: Keyboard | null;
  other: Keyboard | null;
}) {
  if (!keyboard) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center border border-dashed border-rule bg-bg/60">
        <span className="font-mono text-[11px] tracking-widish text-mute">// pick a board</span>
      </div>
    );
  }

  const diff = (a: unknown, b: unknown) =>
    other && (a ?? "") !== (b ?? "") ? "text-rust font-bold" : "text-ink";

  const price = lowestPrice(keyboard);

  return (
    <div className="border border-rule bg-bg">
      <div className="flex items-baseline justify-between border-b border-rule px-2 py-1 font-mono text-[10px] tracking-widish text-mute">
        <span><span className="text-forest">[{keyboard.priceBand ?? "—"}]</span> {keyboard.slug}</span>
        <span>{keyboard.size ?? "—"} · {keyboard.type ?? "—"}</span>
      </div>
      <Link href={`/keyboards/${keyboard.slug}`} className="block">
        <div className="aspect-[4/3] w-full overflow-hidden border-b border-rule bg-rule/30">
          {keyboard.imageUrl ? (
            <img src={keyboard.imageUrl} alt={keyboard.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center font-mono text-[10px] tracking-widish text-mute">
              no_img
            </div>
          )}
        </div>
        <div className="border-b border-rule px-2 py-1.5">
          <h2 className="font-sans text-[13px] font-bold leading-tight text-ink hover:text-forest">
            {keyboard.name}
          </h2>
          {price !== null && (
            <div className="mt-0.5 tabular font-mono text-[13px] font-bold text-ink">
              ৳{price.toLocaleString()}
            </div>
          )}
        </div>
      </Link>

      <table className="w-full font-mono text-[11px]">
        <tbody>
          {(
            [
              ["type", keyboard.type],
              ["size", keyboard.size],
              ["case", keyboard.case],
              ["mounting", keyboard.mounting],
              ["polling_hz", keyboard.pollingHz !== null ? `${keyboard.pollingHz}` : null],
              ["battery_mah", keyboard.batteryMah !== null ? `${keyboard.batteryMah.toLocaleString()}` : null],
              ["price_band", keyboard.priceBand],
            ] as const
          ).map(([label, val], i) => (
            <tr key={label} className="border-b border-rule last:border-b-0">
              <td className="w-28 bg-rule/30 px-2 py-1 tracking-widish text-mute">{label}</td>
              <td className={`px-2 py-1 ${diff(val, other?.[label === "polling_hz" ? "pollingHz" : label === "battery_mah" ? "batteryMah" : (label as keyof Keyboard)])}`}>
                {val ?? "—"}
              </td>
              <td className="w-8 px-2 py-1 text-right tabular text-[9px] text-mute">
                {String(i + 1).padStart(2, "0")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}