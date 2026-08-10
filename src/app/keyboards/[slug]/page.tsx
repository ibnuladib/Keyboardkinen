import Link from "next/link";
import { getAllKeyboards, getKeyboardBySlug } from "@/lib/data";
import SpecTable from "@/components/SpecTable";

export function generateStaticParams() {
  return getAllKeyboards().map((k) => ({ slug: k.slug }));
}

const STALE_DAYS = 14;

function ageDays(iso: string | null): number | null {
  if (!iso) return null;
  const ms = Date.now() - new Date(iso).getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}

function relativeAge(iso: string | null): string {
  const d = ageDays(iso);
  if (d === null) return "never";
  if (d === 0) return "today";
  if (d === 1) return "1 day ago";
  return `${d} days ago`;
}

const bandPill = (band: string | null) => {
  switch (band) {
    case "budget":
      return { cls: "bg-[#6b8a73] text-bg", label: "budget" };
    case "mid":
      return { cls: "bg-forest text-bg", label: "mid" };
    case "premium":
      return { cls: "bg-[#a85d3a] text-bg", label: "premium" };
    default:
      return { cls: "bg-rule text-mute", label: "—" };
  }
};

export default async function KeyboardPage({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const k = getKeyboardBySlug(slug);
  if (!k) return null;

  const band = bandPill(k.priceBand);
  const lastVerified = k.lastVerified ?? null;
  const age = ageDays(lastVerified);
  const isStale = lastVerified === null || (age !== null && age > STALE_DAYS);

  // Lowest current vendor price (scraped).
  let lo: number | null = null;
  for (const v of k.vendors) {
    if (typeof v.price !== "number") continue;
    if (lo === null || v.price < lo) lo = v.price;
  }

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-4">
      <Link href="/" className="font-mono text-[10px] tracking-widish text-mute hover:text-forest">
        ← /catalog
      </Link>

      <div className="mt-2 grid gap-3 md:grid-cols-[1.3fr_1fr]">
        {/* image */}
        <div className="border border-rule bg-bg">
          <div className="flex items-center justify-between border-b border-rule px-2 py-1">
            <span className={`px-1.5 py-px font-mono text-[10px] font-bold tracking-widish ${band.cls}`}>
              band::{band.label}
            </span>
            <span className="font-mono text-[10px] tracking-widish text-mute">
              {[k.size, k.type].filter(Boolean).join(" · ") || "—"}
            </span>
          </div>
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

        {/* info */}
        <div className="border border-rule bg-bg">
          <div className="flex items-center justify-between border-b border-rule px-2 py-1">
            <span className="font-mono text-[10px] tracking-widish text-mute">
              <span className="text-forest">[01]</span> {k.slug}
            </span>
            <span
              title={lastVerified ?? "never verified"}
              className={`font-mono text-[10px] tracking-widish ${
                isStale ? "text-rust" : "text-mute"
              }`}
            >
              {isStale && lastVerified !== null ? "stale · " : ""}verified::{relativeAge(lastVerified)}
            </span>
          </div>
          <div className="px-3 py-3">
            <h1 className="font-slab text-[22px] font-bold leading-tight text-ink">
              {k.name}
            </h1>

            <div className="mt-2 flex items-baseline gap-3 border-y border-rule py-2.5">
              {lo !== null ? (
                <span className="tabular font-mono text-[24px] font-bold text-ink">
                  ৳{lo.toLocaleString()}
                </span>
              ) : (
                <span className="font-mono text-[10px] tracking-widish text-mute">price_unavailable</span>
              )}
              <span className="font-mono text-[10px] tracking-widish text-mute">
                across {k.vendors.filter((v) => v.price !== null).length} vendor
                {k.vendors.filter((v) => v.price !== null).length === 1 ? "" : "s"}
              </span>
            </div>

            <div className="mt-2">
              <div className="mb-1 font-mono text-[10px] tracking-widish text-mute">
                vendors::{k.vendors.length}
              </div>
              <div className="space-y-0.5">
                {k.vendors.length === 0 && (
                  <p className="font-mono text-[11px] text-mute">no vendors</p>
                )}
                {k.vendors.map((v, i) => {
                  // Only treat `url` as a real http(s) link; otherwise fall through to the dashed row.
                  const href = typeof v.url === "string" && /^https?:\/\//.test(v.url) ? v.url : null;
                  return href ? (
                    <a
                      key={i}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between border border-forest bg-forest px-2 py-1.5 font-mono text-[11px] text-bg transition hover:bg-ink hover:border-ink"
                    >
                      <span>
                        {v.name}
                        {typeof v.price === "number" && (
                          <span className="ml-2 tabular opacity-80">
                            ৳{v.price.toLocaleString()}
                          </span>
                        )}
                      </span>
                      <span className="transition group-hover:translate-x-0.5">↗</span>
                    </a>
                  ) : (
                    <div
                      key={i}
                      className="flex items-center justify-between border border-dashed border-rule px-2 py-1.5 font-mono text-[11px] text-mute"
                    >
                      <span>{v.name}</span>
                      <span className="text-[9px] tracking-widish">no_link</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-2">
              <Link
                href={`/compare?a=${k.slug}`}
                className="inline-block border-b border-forest pb-px font-mono text-[11px] tracking-widish text-forest hover:border-ink hover:text-ink"
              >
                + add_to_compare
              </Link>
            </div>
          </div>
        </div>
      </div>

      {k.comments && (
        <blockquote className="mt-3 border-l border-rust pl-3 font-sans text-[12px] italic text-mute">
          {k.comments}
        </blockquote>
      )}

      <section className="mt-5">
        <div className="mb-1.5 flex items-baseline justify-between border-t border-forest pt-1.5">
          <span className="font-mono text-[10px] tracking-widish text-ink">
            <span className="text-forest">[02]</span> specifications
          </span>
          <span className="tabular font-mono text-[10px] tracking-widish text-mute">
            fields=14
          </span>
        </div>
        <SpecTable keyboard={k} />
      </section>
    </div>
  );
}
