"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

export function NavLink({
  href,
  icon: Icon,
  children,
  onNavigate,
}: {
  href: string;
  icon?: LucideIcon;
  children: React.ReactNode;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm transition-colors duration-200 ${
        active ? "bg-ink font-medium text-surface" : "text-iron hover:bg-canvas hover:text-ink"
      }`}
    >
      {Icon && <Icon size={18} strokeWidth={1.75} aria-hidden className={active ? "" : "text-stone"} />}
      {children}
    </Link>
  );
}
