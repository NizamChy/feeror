"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { MenuItem } from "./nav-types";

/**
 * Desktop main navigation. Items with sub-categories open a full-width panel on hover or
 * keyboard focus: the category photo, columns of sub-categories (each heading and each link
 * clickable) and two of its newest products. The top-level label stays a link to the category.
 */
export function MegaNav({ items }: { items: MenuItem[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const schedule = (next: string | null, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), ms);
  };
  // A short delay keeps the panel from flashing while the pointer only passes over the bar,
  // and lets it travel from the label into the panel without closing it.
  const enter = (label: string) => schedule(label, open ? 0 : 90);
  const leave = () => schedule(null, 160);

  // Close the panel after navigating (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(null);
  }
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const activeSlug = pathname.startsWith("/c/") ? pathname.slice(3) : null;

  return (
    <nav
      aria-label="Main"
      className="hidden h-full justify-center gap-8 self-stretch lg:flex"
      onMouseLeave={leave}
    >
      {items.map((item) => {
        const hasPanel = item.groups.length > 0;
        const isOpen = open === item.label;
        const active = item.href === pathname || (!!activeSlug && item.slugs.includes(activeSlug));
        return (
          <div
            key={item.label}
            className="flex h-full items-center"
            onMouseEnter={() => (hasPanel ? enter(item.label) : schedule(null, 60))}
            onFocus={() => hasPanel && setOpen(item.label)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(null);
            }}
          >
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              aria-expanded={hasPanel ? isOpen : undefined}
              onClick={() => setOpen(null)}
              className="group relative flex h-full items-center text-[14px] font-medium tracking-wide text-ink/80 uppercase transition-colors hover:text-ink aria-expanded:text-oxide"
            >
              {item.label}
              <span
                className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-ink transition-transform duration-300 ease-out ${
                  active || isOpen ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                }`}
              />
            </Link>
            {hasPanel && <MegaPanel item={item} open={isOpen} onNavigate={() => setOpen(null)} />}
          </div>
        );
      })}
    </nav>
  );
}

function MegaPanel({
  item,
  open,
  onNavigate,
}: {
  item: MenuItem;
  open: boolean;
  onNavigate: () => void;
}) {
  const link = "transition-colors hover:text-oxide";
  return (
    // Positioned against the sticky header (the nearest positioned ancestor), so it spans
    // the full width right under the bar. Hidden panels stay in the DOM for crawlers but
    // are taken out of the tab order and the accessibility tree.
    <div
      inert={!open}
      onClick={(e) => (e.target as HTMLElement).closest("a") && onNavigate()}
      className={`absolute inset-x-0 top-full border-t border-line bg-surface shadow-[0_24px_40px_-24px_rgb(0_0_0/0.25)] transition-[opacity,translate,visibility] duration-200 ${
        open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
      }`}
    >
      <div className="mx-auto flex max-w-7xl gap-10 px-4 py-8 sm:px-8">
        {item.image && (
          <Link href={item.href} className="group/img relative hidden w-[210px] shrink-0 xl:block">
            <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-mist">
              <Image
                src={item.image}
                alt=""
                fill
                sizes="210px"
                className="object-cover transition duration-700 group-hover/img:scale-105"
              />
            </div>
            <span className="mt-3 block text-[13px] font-semibold tracking-wide uppercase">
              Shop all {item.label} →
            </span>
          </Link>
        )}

        <div className="min-w-0 flex-1 columns-2 gap-10 md:columns-3">
          {item.groups.map((g) => (
            <div key={g.slug} className="mb-6 break-inside-avoid">
              <Link
                href={`/c/${g.slug}`}
                className={`block text-[14px] font-semibold tracking-wide uppercase ${link}`}
              >
                {g.name}
              </Link>
              {g.children.length > 0 && (
                <ul className="mt-2.5 space-y-2">
                  {g.children.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/c/${c.slug}`}
                        className={`text-[13px] tracking-wide text-ink/70 uppercase ${link}`}
                      >
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <Link
            href={item.href}
            className={`block break-inside-avoid text-[13px] font-medium text-stone underline underline-offset-4 xl:hidden ${link}`}
          >
            View all {item.label}
          </Link>
        </div>

        {item.featured.length > 0 && (
          <div className="flex shrink-0 gap-4">
            {item.featured.map((p) => (
              <Link key={p.slug} href={`/p/${p.slug}`} className="group/img w-[180px]">
                <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-mist">
                  <Image
                    src={p.image}
                    alt=""
                    fill
                    sizes="180px"
                    className="object-cover transition duration-700 group-hover/img:scale-105"
                  />
                </div>
                <span className="mt-2 line-clamp-1 block text-[13px] text-ink/80">{p.title}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
