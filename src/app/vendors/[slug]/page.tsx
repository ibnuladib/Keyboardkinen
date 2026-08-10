import Link from "next/link";
import { getAllVendors, getVendorBySlug, getKeyboardsByVendor } from "@/lib/data";

export function generateStaticParams() {
  return getAllVendors().map((v) => ({ slug: v.slug }));
}

const FIELD_LABELS: Array<[keyof import("@/lib/types").Vendor, string]> = [
  ["address", "addr"],
  ["contact", "contact"],
  ["facebook", "facebook"],
  ["website", "website"],
  ["social", "social"],
  ["distributorBrand", "brands"],
];

export default async function VendorPage({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = getVendorBySlug(slug);
  if (!v) return null;

  const keyboards = getKeyboardsByVendor(v.name);

  return (
    <div className="mx-auto max-w-[900px] px-5 py-4">
      <Link href="/" className="font-mono text-[10px] tracking-widish text-mute hover:text-forest">
        ← /catalog
      </Link>

      <header className="mt-2 border-t border-forest pt-3">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="font-slab text-[24px] font-bold leading-tight text-ink">
            {v.name}
          </h1>
          <span className="tabular font-mono text-[10px] tracking-widish text-mute">
            inv={keyboards.length}
          </span>
        </div>
      </header>

      <section className="mt-3 border border-rule bg-bg">
        <div className="border-b border-rule px-2 py-1 font-mono text-[10px] tracking-widish text-mute">
          <span className="text-forest">[META]</span>
        </div>
        <dl className="font-mono text-[12px]">
          {FIELD_LABELS.map(([key, label]) => {
            const value = v[key];
            if (!value) return null;
            return (
              <div key={key} className="flex border-b border-rule last:border-b-0">
                <dt className="w-28 shrink-0 border-r border-rule bg-rule/30 px-2 py-1 tracking-widish text-mute">
                  {label}
                </dt>
                <dd className="px-2 py-1 text-ink">
                  {key === "facebook" || key === "website" ? (
                    <a href={value as string} target="_blank" rel="noopener noreferrer" className="border-b border-forest pb-px text-forest hover:border-ink hover:text-ink">
                      {value}
                    </a>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      {v.remarks && (
        <blockquote className="mt-3 border-l border-rust pl-3 font-sans text-[12px] italic text-mute">
          {v.remarks}
        </blockquote>
      )}

      <section className="mt-4">
        <div className="mb-1.5 flex items-baseline justify-between border-t border-forest pt-1.5">
          <span className="font-mono text-[10px] tracking-widish text-ink">
            <span className="text-forest">[INVENTORY]</span>
          </span>
          <span className="tabular font-mono text-[10px] tracking-widish text-mute">
            {keyboards.length} boards
          </span>
        </div>
        {keyboards.length === 0 ? (
          <div className="border border-dashed border-rule p-3 text-center">
            <span className="font-mono text-[11px] tracking-widish text-mute">// no_keyboards</span>
          </div>
        ) : (
          <div className="border border-rule bg-bg">
            <ul className="font-mono text-[12px]">
              {keyboards.map((k) => (
                <li key={k.slug} className="flex items-baseline justify-between gap-2 border-b border-rule px-2 py-1 last:border-b-0 hover:bg-rule/40">
                  <Link href={`/keyboards/${k.slug}`} className="text-ink hover:text-forest">
                    {k.name}
                  </Link>
                  <span className="tabular text-ink">
                    {(() => {
                      let lo: number | null = null;
                      for (const v of k.vendors) {
                        if (typeof v.price !== "number") continue;
                        if (lo === null || v.price < lo) lo = v.price;
                      }
                      return lo !== null ? `৳${lo.toLocaleString()}` : "—";
                    })()}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}