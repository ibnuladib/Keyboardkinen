import Link from "next/link";
import { getAllKeyboards, getKeyboardBySlug } from "@/lib/data";
import KeyboardChips from "@/components/KeyboardChips";
import KeyboardSpecs from "@/components/KeyboardSpecs";

export function generateStaticParams() {
  return getAllKeyboards().map((k) => ({ slug: k.slug }));
}

// Vendor row. Real http(s) url → CTA; otherwise a dashed placeholder row.
function VendorRow({ name, price, url }: { name: string; price: number | null; url: string | null }) {
  const href = typeof url === "string" && /^https?:\/\//.test(url) ? url : null;
  if (!href) {
    return (
      <div className="flex items-center justify-between border border-dashed border-rule px-2 py-1 font-mono text-[11px] text-mute">
        <span className="truncate">{name}</span>
        <span className="text-[9px] tracking-widish">no_link</span>
      </div>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center justify-between border border-forest bg-forest px-2 py-1.5 font-mono text-[11px] text-bg transition hover:bg-ink hover:border-ink"
    >
      <div className="flex items-baseline gap-2 truncate">
        <span className="font-bold truncate">{name}</span>
        {typeof price === "number" && (
          <span className="tabular opacity-80">৳{price.toLocaleString()}</span>
        )}
      </div>
      <span>↗</span>
    </a>
  );
}

function ageText(iso: string | null): string {
  if (!iso) return "—";
  const d = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
  if (d === 0) return "today";
  if (d === 1) return "1d";
  return `${d}d`;
}

function currentPrice(k: import("@/lib/types").Keyboard): number | null {
  let lo: number | null = null;
  for (const v of k.vendors) {
    if (typeof v.price !== "number") continue;
    if (lo === null || v.price < lo) lo = v.price;
  }
  if (lo !== null) return lo;
  return (k as import("@/lib/types").Keyboard & { price?: number | null }).price ?? null;
}

export default async function KeyboardPage({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const k = getKeyboardBySlug(slug);
  if (!k) return null;

  const price = currentPrice(k);
  const inStock = price !== null;
  const verified = ageText(k.lastVerified);

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-2.5">
      <div className="flex items-baseline justify-between">
        <Link href="/" className="font-mono text-[10px] tracking-widish text-mute hover:text-forest">
          ← /catalog
        </Link>
        <div className="flex items-baseline gap-3 font-mono text-[10px] tracking-widish text-mute">
          {k.tier && <span className="font-bold text-rust">★ TIER {k.tier}</span>}
          <span>stock: {inStock ? "in" : "—"}</span>
          <span>verified {verified}</span>
        </div>
      </div>

      {/* Row 1: image left, name+tiles+comment+vendor right */}
      <div className="mt-1.5 grid gap-3 md:grid-cols-[260px_1fr]">
        {/* image — small */}
        <div className="border border-rule bg-bg">
          <div className="aspect-[4/3] w-full overflow-hidden bg-rule/30">
            {k.imageUrl ? (
              <img src={k.imageUrl} alt={k.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center font-mono text-[10px] tracking-widish text-mute">
                no_img
              </div>
            )}
          </div>
        </div>

        {/* right column: name + tiles + comment + vendor */}
        <div className="flex min-w-0 flex-col">
          <h1 className="font-slab text-[34px] font-bold leading-none text-ink">
            {k.name}
          </h1>
          <div className="mt-1 font-mono text-[10px] tracking-widish text-mute">
            {[k.size, k.type, k.sound && `sound · ${k.sound.toLowerCase().split(",")[0].trim()}`]
              .filter(Boolean).join(" · ")}
          </div>

          {/* tiles */}
          <div className="mt-1.5 grid grid-cols-4 border border-rule">
            <div className="border-r border-rule px-2 py-1">
              <div className="font-mono text-[8px] tracking-widish text-mute">PRICE</div>
              {price !== null ? (
                <div className="tabular font-mono text-[15px] font-bold text-ink">
                  ৳{price.toLocaleString()}
                </div>
              ) : (
                <div className="font-mono text-[10px] tracking-widish text-mute">n/a</div>
              )}
            </div>
            <div className="border-r border-rule px-2 py-1">
              <div className="font-mono text-[8px] tracking-widish text-mute">MRP</div>
              {k.mrp !== null ? (
                <>
                  <div className="tabular font-mono text-[11px] text-mute line-through">
                    ৳{k.mrp.toLocaleString()}
                  </div>
                  {k.priceChangePct !== null && (
                    <div className="tabular font-mono text-[9px] text-forest">
                      {k.priceChangePct > 0 ? "+" : ""}{k.priceChangePct.toFixed(2)}%
                    </div>
                  )}
                </>
              ) : (
                <div className="font-mono text-[10px] tracking-widish text-mute">—</div>
              )}
            </div>
            <div className="border-r border-rule px-2 py-1">
              <div className="font-mono text-[8px] tracking-widish text-mute">POLL</div>
              <div className="font-mono text-[11px] text-ink">{k.pollingHz ? `${k.pollingHz}hz` : "—"}</div>
            </div>
            <div className="px-2 py-1">
              <div className="font-mono text-[8px] tracking-widish text-mute">BATT</div>
              <div className="font-mono text-[11px] text-ink">
                {k.batteryMah ? `${(k.batteryMah / 1000).toFixed(k.batteryMah % 1000 ? 1 : 0)}K` : "—"}
              </div>
            </div>
          </div>

          {/* comment + vendor side-by-side when comment exists */}
          {k.comments && (
            <div className="mt-1.5 border-l-[3px] border-rust pl-2 font-sans text-[12px] italic text-mute">
              {k.comments}
            </div>
          )}

          {/* vendor */}
          <div className="mt-1.5">
            <div className="mb-0.5 font-mono text-[10px] tracking-widish text-mute">
              VENDOR · {k.vendors.length} LISTED
            </div>
            <div className="space-y-1">
              {k.vendors.length === 0 && (
                <p className="font-mono text-[11px] text-mute">no vendors</p>
              )}
              {k.vendors.map((v, i) => (
                <VendorRow key={i} name={v.name} price={v.price} url={v.url} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: chips + compare link */}
      <div className="mt-2 flex items-baseline justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-baseline gap-1">
          <KeyboardChips keyboard={k} inline />
        </div>
        <Link
          href={`/compare?a=${k.slug}`}
          className="shrink-0 border-b border-forest pb-px font-mono text-[11px] tracking-widish text-forest hover:border-ink hover:text-ink"
        >
          + add_to_compare
        </Link>
      </div>

      {/* Row 3: specs — full width */}
      <div className="mt-2">
        <KeyboardSpecs keyboard={k} />
      </div>
    </div>
  );
}
