"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";

/** Fixed-size pulsing dot; only visible while this link's navigation is pending. */
function PendingHint() {
  const { pending } = useLinkStatus();
  return <span aria-hidden data-pending={pending} className="link-hint ml-auto shrink-0" />;
}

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
      className={`group flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm transition-[background-color,color,transform] duration-200 active:scale-[0.97] ${
        active ? "bg-ink font-medium text-surface" : "text-iron hover:bg-canvas hover:text-ink"
      }`}
    >
      {Icon && (
        <Icon
          size={18}
          strokeWidth={1.75}
          aria-hidden
          className={`transition-colors duration-200 ${active ? "" : "text-stone group-hover:text-ink"}`}
        />
      )}
      {children}
      <PendingHint />
    </Link>
  );
}
