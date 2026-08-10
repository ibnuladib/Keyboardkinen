import Link from "next/link";
import SearchBox from "./SearchBox";
import ThemeToggle from "./ThemeToggle";
import type { Keyboard, Vendor } from "@/lib/types";

type Props = { keyboards: Keyboard[]; vendors: Vendor[] };

export default function Header({ keyboards, vendors }: Props) {
  return (
    <header className="border-b border-rule bg-bg/85 backdrop-blur">
      <div className="mx-auto flex max-w-[1100px] items-center gap-5 px-5 py-2.5">
        <Link href="/" className="flex items-baseline gap-2 leading-none">
          <span className="inline-block h-3 w-3 bg-forest" />
          <span className="font-mono text-[12px] font-bold tracking-widish text-ink">
            kbd.bd
          </span>
          <span className="font-mono text-[10px] tracking-widish text-mute">
            · BD keyboards
          </span>
        </Link>
        <nav className="flex items-baseline gap-3.5 font-mono text-[11px] tracking-widish text-mute">
          <Link href="/" className="hover:text-forest">catalog</Link>
          <Link href="/compare" className="hover:text-forest">compare</Link>
          <details className="relative">
            <summary className="cursor-pointer hover:text-forest list-none">
              vendors [{vendors.length}]
            </summary>
            <ul className="absolute left-0 top-full z-30 mt-1 w-60 border border-rule bg-bg p-1">
              {vendors.map((v) => (
                <li key={v.slug}>
                  <Link
                    href={`/vendors/${v.slug}`}
                    className="block px-2 py-1 text-ink hover:bg-rule"
                  >
                    {v.name}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        </nav>
        <div className="flex-1 max-w-xs">
          <SearchBox keyboards={keyboards} />
        </div>
        <ThemeToggle />
      </div>
    </header>
  );
}