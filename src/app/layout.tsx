import "../styles/globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Header from "@/components/Header";
import { getAllKeyboards, getAllVendors } from "@/lib/data";

export const metadata: Metadata = {
  title: "Keyboard BD — Akhlaq × SamBoga tier list",
  description:
    "Mechanical keyboards available in Bangladesh, tiered by Akhlaq and SamBoga. Compare boards, find vendors, pay in BDT.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const keyboards = getAllKeyboards();
  const vendors = getAllVendors();
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Header keyboards={keyboards} vendors={vendors} />
        <main>{children}</main>
        <footer className="mt-16 border-t border-rule py-4 font-mono text-[10px] tracking-widish text-mute">
          <div className="mx-auto flex max-w-[1100px] flex-wrap items-baseline justify-between gap-2 px-5">
            <span>AKG × SamBoga // BD keyboard index</span>
            <span className="tabular">[{keyboards.length} boards · {vendors.length} vendors]</span>
          </div>
        </footer>
      </body>
    </html>
  );
}