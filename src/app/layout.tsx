import "../styles/globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Header from "@/components/Header";
import { getAllKeyboards, getAllVendors } from "@/lib/data";

export const metadata: Metadata = {
  title: "kbd.bd — Bangladesh mechanical keyboard index",
  description:
    "Mechanical keyboards available in Bangladesh with live BDT prices from local vendors. Filter by price band, compare boards.",
};

// ponytail: inline blocking script in <head> applies the persisted theme class
// before first paint, so dark-mode users don't see a light-mode flash.
const themeScript = `(function(){try{var t=localStorage.getItem('kbdbd-theme');if(t==='dark')document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const keyboards = getAllKeyboards();
  const vendors = getAllVendors();
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen">
        <Header keyboards={keyboards} vendors={vendors} />
        <main>{children}</main>
        <footer className="mt-16 border-t border-rule py-4 font-mono text-[10px] tracking-widish text-mute">
          <div className="mx-auto flex max-w-[1100px] flex-wrap items-baseline justify-between gap-2 px-5">
            <span>kbd.bd // BD keyboard index</span>
            <span className="tabular">[{keyboards.length} boards · {vendors.length} vendors]</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
