import Link from "next/link";
import SearchBox from "./SearchBox";
import type { Keyboard, Vendor } from "@/lib/types";

type Props = {
  keyboards: Keyboard[];
  vendors: Vendor[];
};

export default function Header({ keyboards, vendors }: Props) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Keyboard BD
        </Link>
        <SearchBox keyboards={keyboards} />
        <nav className="flex items-center gap-5 text-sm text-muted">
          <Link href="/" className="hover:text-ink">Keyboards</Link>
          <Link href="/compare" className="hover:text-ink">Compare</Link>
          <details className="relative">
            <summary className="cursor-pointer hover:text-ink list-none">Vendors</summary>
            <ul className="absolute right-0 mt-2 w-56 rounded-md border border-line bg-white p-2 shadow-lg">
              {vendors.map((v) => (
                <li key={v.slug}>
                  <Link
                    href={`/vendors/${v.slug}`}
                    className="block rounded px-2 py-1 text-sm text-ink hover:bg-bg"
                  >
                    {v.name}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        </nav>
      </div>
    </header>
  );
}
