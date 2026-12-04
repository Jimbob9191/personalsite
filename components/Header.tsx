"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile } from "@/lib/site";

const links = [
  { href: "/", label: "Index" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export default function Header() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // The canvas homepage has its own pills instead of the receipt top bar.
  if (pathname === "/") return null;

  return (
    <header className="topbar">
      <Link href="/" className="topbar-mark">[ {profile.initials} ]</Link>
      <nav aria-label="Main">
        <ul>
          {links.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} aria-current={isActive(href) ? "page" : undefined}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
