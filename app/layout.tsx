import type { Metadata } from "next";
import "@fontsource/hedvig-letters-sans/latin-400.css";
import "@fontsource/hedvig-letters-serif/latin-400.css";
import "./globals.css";
import { Header } from "@/components/header";
import { VisitProvider } from "@/components/visit-provider";
import { getMenu } from "@/lib/db/menu";

export const metadata: Metadata = {
  title: { default: "Sorrel Row", template: "%s | Sorrel Row" },
  description: "A concept website for an invented fine dining restaurant: five plates, one seating, seven o’clock.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const courses = await getMenu();
  return (
    <html lang="en" data-pal="wine" data-scroll-behavior="smooth">
      <body>
        <VisitProvider courses={courses}>
          <Header />
          <main>{children}</main>
        </VisitProvider>
        <footer>
          <span>14 Sorrel Row</span>
          <span>Wednesday to Saturday, doors 6:30</span>
          <span>555 0142</span>
        </footer>
      </body>
    </html>
  );
}
