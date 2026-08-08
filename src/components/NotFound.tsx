import Link from "next/link";

export default function NotFound({ subject }: { subject: string }) {
  return (
    <main className="mx-auto max-w-5xl px-6 py-20 text-center">
      <h1 className="text-2xl font-semibold text-ink">{subject} not found</h1>
      <Link href="/" className="mt-4 inline-block text-muted hover:text-ink">
        ← Back to all keyboards
      </Link>
    </main>
  );
}