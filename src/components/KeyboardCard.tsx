import Link from "next/link";
import type { Keyboard } from "@/lib/types";

const tierClass = (tier: string | null) =>
  tier === "S"
    ? "bg-ink text-white"
    : tier === "A"
      ? "bg-ink/80 text-white"
      : tier === "B"
        ? "bg-ink/60 text-white"
        : tier === "C"
          ? "bg-ink/40 text-white"
          : "bg-line text-muted";

export default function KeyboardCard({ keyboard }: { keyboard: Keyboard }) {
  const { slug, name, imageUrl, price, mrp, tier } = keyboard;

  return (
    <Link
      href={`/keyboards/${slug}`}
      className="group block rounded-lg border border-line bg-white p-3 transition hover:border-ink"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-md bg-line">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted">
            Image unavailable
          </div>
        )}
        {tier && (
          <span className={`absolute right-2 top-2 rounded px-1.5 py-0.5 text-xs font-medium ${tierClass(tier)}`}>
            {tier}
          </span>
        )}
      </div>
      <div className="mt-3">
        <h3 className="truncate text-sm font-medium text-ink">{name}</h3>
        <div className="mt-1 flex items-baseline gap-2">
          {price !== null ? (
            <span className="text-sm font-semibold">৳{price.toLocaleString()}</span>
          ) : (
            <span className="text-sm text-muted">Price unavailable</span>
          )}
          {mrp !== null && price !== null && mrp > price && (
            <span className="text-xs text-muted line-through">
              ৳{mrp.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
