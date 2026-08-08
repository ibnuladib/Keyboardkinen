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

  return (
    <div className="rounded-lg border border-line bg-white p-5">
      <Link href={`/keyboards/${keyboard.slug}`} className="block">
        {keyboard.imageUrl ? (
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
          <tr className={(keyboard.type ?? '') !== (other?.type ?? '') ? "bg-yellow-50" : ""}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Type</th>
            <td className="text-ink">{keyboard.type ?? "—"}</td>
          </tr>
          <tr className={(keyboard.size ?? '') !== (other?.size ?? '') ? "bg-yellow-50" : ""}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Size</th>
            <td className="text-ink">{keyboard.size ?? "—"}</td>
          </tr>
          <tr className={(keyboard.case ?? '') !== (other?.case ?? '') ? "bg-yellow-50" : ""}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Case</th>
            <td className="text-ink">{keyboard.case ?? "—"}</td>
          </tr>
          <tr className={(keyboard.mounting ?? '') !== (other?.mounting ?? '') ? "bg-yellow-50" : ""}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Mounting</th>
            <td className="text-ink">{keyboard.mounting ?? "—"}</td>
          </tr>
          <tr className={keyboard.pollingHz !== (other?.pollingHz ?? null) ? "bg-yellow-50" : ""}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Polling</th>
            <td className="text-ink">{keyboard.pollingHz !== null ? `${keyboard.pollingHz} Hz` : "—"}</td>
          </tr>
          <tr className={keyboard.batteryMah !== (other?.batteryMah ?? null) ? "bg-yellow-50" : ""}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Battery</th>
            <td className="text-ink">{keyboard.batteryMah !== null ? `${keyboard.batteryMah.toLocaleString()} mAh` : "—"}</td>
          </tr>
          <tr className={(keyboard.tier ?? '') !== (other?.tier ?? '') ? "bg-yellow-50" : ""}>
            <th className="py-1 pr-3 text-left font-normal text-muted">Tier</th>
            <td className="text-ink">{keyboard.tier ?? "—"}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
