"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <Link
      href={href}
      className={`block rounded px-2 py-1.5 ${active ? "bg-bone/15 text-bone" : "text-bone/75 hover:bg-bone/10 hover:text-bone"}`}
    >
      {children}
    </Link>
  );
}
