import Link from "next/link";
import { getAllKeyboards, getKeyboardBySlug } from "@/lib/data";
import SpecTable from "@/components/SpecTable";

export function generateStaticParams() {
  return getAllKeyboards().map((k) => ({ slug: k.slug }));
}

export default async function KeyboardPage({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const k = getKeyboardBySlug(slug);
  if (!k) return null;

  // TODO Task 9: drop mrp/price references, use new priceBand + vendor prices
  const kAny = k as any;
  const mrp = kAny.mrp ?? null;
  const price = kAny.price ?? null;
  const tier = kAny.tier ?? null;
  const discount =
    mrp !== null && price !== null && mrp > price
      ? Math.round(((mrp - price) / mrp) * 100)
      : null;

  // TODO Task 9: replace tier badge with price-band pill
  const tierBg = tier === "S" ? "bg-forest"
    : tier === "A" ? "bg-[#6b8a73]"
    : tier === "B" ? "bg-[#a89464]"
    : tier === "C" ? "bg-rule"
    : "bg-rule";

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-4">
      <Link href="/" className="font-mono text-[10px] tracking-widish text-mute hover:text-forest">
        ← /catalog
      </Link>

      <div className="mt-2 grid gap-3 md:grid-cols-[1.3fr_1fr]">
        {/* image */}
        <div className="border border-rule bg-bg">
          <div className="flex items-center justify-between border-b border-rule px-2 py-1">
            <span className={`px-1.5 py-px font-mono text-[10px] font-bold tracking-widish ${tierBg} ${tier === "S" || tier === "A" ? "text-bg" : "text-ink"}`}>
              tier::{tier ?? "—"}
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
          <div className="border-b border-rule px-2 py-1">
            <span className="font-mono text-[10px] tracking-widish text-mute">
              <span className="text-forest">[01]</span> {k.slug}
            </span>
          </div>
          <div className="px-3 py-3">
            <h1 className="font-slab text-[22px] font-bold leading-tight text-ink">
              {k.name}
            </h1>

            <div className="mt-2 flex items-baseline gap-3 border-y border-rule py-2.5">
              {price !== null ? (
                <>
                  <span className="tabular font-mono text-[24px] font-bold text-ink">
                    ৳{price.toLocaleString()}
                  </span>
                  {mrp !== null && mrp > price && (
                    <span className="tabular font-mono text-[11px] text-mute line-through">
                      ৳{mrp.toLocaleString()}
                    </span>
                  )}
                  {discount !== null && (
                    <span className="bg-rust px-1.5 py-0.5 tabular font-mono text-[9px] font-bold tracking-widish text-bg">
                      -{discount}%
                    </span>
                  )}
                </>
              ) : (
                <span className="font-mono text-[10px] tracking-widish text-mute">price_unavailable</span>
              )}
            </div>

            <div className="mt-2">
              <div className="mb-1 font-mono text-[10px] tracking-widish text-mute">
                vendors::{k.vendors.length}
              </div>
              <div className="space-y-0.5">
                {k.vendors.length === 0 && (
                  <p className="font-mono text-[11px] text-mute">no vendors</p>
                )}
                {k.vendors.map((v, i) =>
                  v.url ? (
                    <a
                      key={i}
                      href={v.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between border border-forest bg-forest px-2 py-1.5 font-mono text-[11px] text-bg transition hover:bg-ink hover:border-ink"
                    >
                      <span>{v.name}</span>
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
                  )
                )}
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