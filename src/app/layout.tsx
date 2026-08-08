import "../styles/globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Header from "@/components/Header";
import { getAllKeyboards, getAllVendors } from "@/lib/data";

export const metadata: Metadata = {
  title: "Keyboard BD",
  description: "Find the right mechanical keyboard in Bangladesh.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const keyboards = getAllKeyboards();
  const vendors = getAllVendors();
  return (
    <html lang="en">
      <body>
        <Header keyboards={keyboards} vendors={vendors} />
        {children}
      </body>
    </html>
  );
}
