import Link from "next/link";

export default function NotFound({ subject }: { subject: string }) {
  return (
    <div className="mx-auto max-w-[500px] px-5 py-20 text-center">
      <div className="font-mono text-[10px] tracking-widish text-mute">
        <span className="text-rust">[404]</span> not_found
      </div>
      <h1 className="mt-2 font-slab text-[22px] font-bold text-ink">
        {subject} // not_found
      </h1>
      <Link
        href="/"
        className="mt-4 inline-block border-b border-forest pb-px font-mono text-[11px] tracking-widish text-forest hover:border-ink hover:text-ink"
      >
        ← /catalog
      </Link>
    </div>
  );
}