import { getAllKeyboards } from "@/lib/data";
import CompareView from "@/components/CompareView";

export default function ComparePage() {
  const keyboards = getAllKeyboards();
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="mb-6 text-2xl font-semibold tracking-tight text-ink">Compare</h1>
      <CompareView keyboards={keyboards} />
    </main>
  );
}