import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllVendors, getVendorBySlug, getKeyboardsByVendor } from "@/lib/data";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getAllVendors().map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({
  params,
}: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const v = getVendorBySlug(slug);
  return { title: v ? `${v.name} — Keyboard BD` : "Keyboard BD" };
}

export default async function VendorPage({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const v = getVendorBySlug(slug);
  if (!v) notFound();

  const keyboards = getKeyboardsByVendor(v.name);

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link href="/" className="text-sm text-muted hover:text-ink">← All keyboards</Link>

      <h1 className="mt-6 text-3xl font-semibold tracking-tight text-ink">{v.name}</h1>

      <dl className="mt-6 grid gap-y-3 text-sm sm:grid-cols-[10rem_1fr]">
        {v.address && (
          <>
            <dt className="text-muted">Address</dt>
            <dd className="text-ink">{v.address}</dd>
          </>
        )}
        {v.contact && (
          <>
            <dt className="text-muted">Contact</dt>
            <dd className="text-ink">{v.contact}</dd>
          </>
        )}
        {v.facebook && (
          <>
            <dt className="text-muted">Facebook</dt>
            <dd>
              <a href={v.facebook} target="_blank" rel="noopener noreferrer" className="text-ink underline">
                {v.facebook}
              </a>
            </dd>
          </>
        )}
        {v.website && (
          <>
            <dt className="text-muted">Website</dt>
            <dd>
              <a href={v.website} target="_blank" rel="noopener noreferrer" className="text-ink underline">
                {v.website}
              </a>
            </dd>
          </>
        )}
        {v.social && (
          <>
            <dt className="text-muted">Social</dt>
            <dd className="text-ink">{v.social}</dd>
          </>
        )}
        {v.distributorBrand && (
          <>
            <dt className="text-muted">Distributor of</dt>
            <dd className="text-ink">{v.distributorBrand}</dd>
          </>
        )}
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