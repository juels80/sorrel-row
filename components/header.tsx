"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const pages = [
  ["/menu", "Menu"],
  ["/evening", "Evening"],
  ["/private", "Private"],
  ["/gifts", "Gifts"],
  ["/reserve", "Reserve"],
] as const;

export function Header() {
  const path = usePathname();
  return (
    <header className="top">
      <Link href="/">Sorrel Row</Link>
      <nav aria-label="Main">
        {pages.map(([href, label]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
