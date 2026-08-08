import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllKeyboards, getKeyboardBySlug } from "@/lib/data";
import SpecTable from "@/components/SpecTable";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getAllKeyboards().map((k) => ({ slug: k.slug }));
}

export async function generateMetadata({
  params,
}: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const k = getKeyboardBySlug(slug);
  return { title: k ? `${k.name} — Keyboard BD` : "Keyboard BD" };
}

export default async function KeyboardPage({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const k = getKeyboardBySlug(slug);
  if (!k) notFound();

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <Link href="/" className="text-sm text-muted hover:text-ink">← All keyboards</Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-lg border border-line bg-white">
          {k.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={k.imageUrl} alt={k.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-muted">
              Image unavailable
            </div>
          )}
        </div>

        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink">{k.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {[k.type, k.size, k.tier].filter(Boolean).join(" · ")}
          </p>

          <div className="mt-4 flex items-baseline gap-3">
            {k.price !== null ? (
              <span className="text-2xl font-semibold text-ink">
                ৳{k.price.toLocaleString()}
              </span>
            ) : (
              <span className="text-muted">Price unavailable</span>
            )}
            {k.mrp !== null && k.price !== null && k.mrp > k.price && (
              <span className="text-muted line-through">
                ৳{k.mrp.toLocaleString()}
              </span>
            )}
            {k.priceChangePct !== null && (
              <span className={k.priceChangePct < 0 ? "text-sm text-emerald-700" : "text-sm text-muted"}>
                {k.priceChangePct > 0 ? "+" : ""}{k.priceChangePct.toFixed(1)}%
              </span>
            )}
          </div>

          <div className="mt-6 space-y-2">
            <h2 className="text-xs uppercase tracking-wide text-muted">Buy from</h2>
            {k.vendors.length === 0 && (
              <p className="text-sm text-muted">No vendors listed.</p>
            )}
            {k.vendors.map((v, i) =>
              v.url ? (
                <a
                  key={i}
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full rounded-md border border-ink bg-ink px-4 py-2 text-center text-sm font-medium text-white hover:bg-ink/90"
                >
                  {v.name} ↗
                </a>
              ) : (
                <button
                  key={i}
                  disabled
                  aria-disabled="true"
                  title="Link unavailable"
                  className="block w-full cursor-not-allowed rounded-md border border-line bg-line px-4 py-2 text-center text-sm text-muted"
                >
                  {v.name} (link unavailable)
                </button>
              )
            )}
          </div>

          <div className="mt-6">
            <Link
              href={`/compare?a=${k.slug}`}
              className="text-sm text-muted hover:text-ink"
            >
              Add to compare →
            </Link>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="mb-4 text-lg font-medium text-ink">Specs</h2>
        <SpecTable keyboard={k} />
      </section>
    </main>
  );
}