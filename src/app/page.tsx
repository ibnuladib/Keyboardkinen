import { getAllKeyboards } from "@/lib/data";
import HomeGrid from "@/components/HomeGrid";

export default function HomePage() {
  const keyboards = getAllKeyboards();
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Find your keyboard.</h1>
      <p className="mt-2 text-muted">
        {keyboards.length} mechanical keyboards available in Bangladesh.
      </p>
      <div className="mt-8">
        <HomeGrid keyboards={keyboards} />
      </div>
    </main>
  );
}
