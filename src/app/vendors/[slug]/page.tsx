import Link from "next/link";
import { getAllVendors, getVendorBySlug, getKeyboardsByVendor } from "@/lib/data";

export function generateStaticParams() {
  return getAllVendors().map((v) => ({ slug: v.slug }));
}

const FIELD_LABELS: Array<[keyof import("@/lib/types").Vendor, string]> = [
  ["address", "Address"],
  ["contact", "Contact"],
  ["facebook", "Facebook"],
  ["website", "Website"],
  ["social", "Social"],
  ["distributorBrand", "Distributor of"],
];

const LinkRow = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="text-ink underline">
    {children}
  </a>
);

export default async function VendorPage({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = getVendorBySlug(slug);
  if (!v) return null;

  const keyboards = getKeyboardsByVendor(v.name);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link href="/" className="text-sm text-muted hover:text-ink">← All keyboards</Link>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-ink">{v.name}</h1>

      <dl className="mt-6 grid gap-y-3 text-sm sm:grid-cols-[10rem_1fr]">
        {FIELD_LABELS.map(([key, label]) => {
          const value = v[key];
          if (!value) return null;
          return (
            <div key={key} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd className="text-ink">
                {key === "facebook" || key === "website" ? (
                  <LinkRow href={value as string}>{value}</LinkRow>
                ) : (
                  value
                )}
              </dd>
            </div>
          );
        })}
      </dl>

      {v.remarks && (
        <p className="mt-6 max-w-2xl text-sm leading-relaxed text-ink">{v.remarks}</p>
      )}

      <section className="mt-10">
        <h2 className="mb-4 text-lg font-medium text-ink">
          Keyboards sold by {v.name} ({keyboards.length})
        </h2>
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {keyboards.length === 0 && (
            <li className="px-4 py-3 text-sm text-muted">No keyboards listed.</li>
          )}
          {keyboards.map((k) => (
            <li key={k.slug} className="flex items-center justify-between px-4 py-3">
              <Link href={`/keyboards/${k.slug}`} className="text-ink hover:underline">
                {k.name}
              </Link>
              <span className="text-sm text-muted">
                {k.price !== null ? `৳${k.price.toLocaleString()}` : "—"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}