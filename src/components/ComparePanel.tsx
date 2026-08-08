import Link from "next/link";
import type { Keyboard } from "@/lib/types";

export default function ComparePanel({
  keyboard,
  other,
}: {
  keyboard: Keyboard | null;
  other: Keyboard | null;
}) {
  if (!keyboard) {
    return (
      <div className="rounded-lg border border-dashed border-line p-8 text-center text-muted">
        Pick a keyboard
      </div>
    );
  }

  const diffClass = (val: string | number | null | undefined, otherVal: string | number | null | undefined) => {
    if (!other) return "";
    const a = (val ?? "").toString();
    const b = (otherVal ?? "").toString();
    return a !== b ? "bg-yellow-50" : "";
  };

  return (
    <div className="rounded-lg border border-line bg-white p-5">
      <Link href={`/keyboards/${keyboard.slug}`} className="block">
        {keyboard.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={keyboard.imageUrl}
            alt={keyboard.name}
            className="aspect-square w-full rounded-md object-cover"
          />
        ) : (
          <div className="flex aspect-square items-center justify-center rounded-md bg-line text-muted">
            Image unavailable
          </div>
        )}
        <h2 className="mt-3 text-lg font-semibold text-ink">{keyboard.name}</h2>
      </Link>
      {keyboard.price !== null && (
        <p className="mt-1 text-sm font-medium text-ink">৳{keyboard.price.toLocaleString()}</p>
      )}

      <table className="mt-4 w-full text-sm">
        <tbody>
          <tr className={diffClass(keyboard.type, other?.type)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Type</th>
            <td className="text-ink">{keyboard.type ?? "—"}</td>
          </tr>
          <tr className={diffClass(keyboard.size, other?.size)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Size</th>
            <td className="text-ink">{keyboard.size ?? "—"}</td>
          </tr>
          <tr className={diffClass(keyboard.case, other?.case)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Case</th>
            <td className="text-ink">{keyboard.case ?? "—"}</td>
          </tr>
          <tr className={diffClass(keyboard.mounting, other?.mounting)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Mounting</th>
            <td className="text-ink">{keyboard.mounting ?? "—"}</td>
          </tr>
          <tr className={diffClass(keyboard.pollingHz, other?.pollingHz)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Polling</th>
            <td className="text-ink">{keyboard.pollingHz !== null ? `${keyboard.pollingHz} Hz` : "—"}</td>
          </tr>
          <tr className={diffClass(keyboard.batteryMah, other?.batteryMah)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Battery</th>
            <td className="text-ink">{keyboard.batteryMah !== null ? `${keyboard.batteryMah.toLocaleString()} mAh` : "—"}</td>
          </tr>
          <tr className={diffClass(keyboard.tier, other?.tier)}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Tier</th>
            <td className="text-ink">{keyboard.tier ?? "—"}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}