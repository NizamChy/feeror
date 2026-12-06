"use client";

import { ChevronDown, Heart, Menu, Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { MenuItem } from "./nav-types";
import { useOverlay } from "@/lib/use-overlay";
import { useWishlist } from "@/lib/wishlist";

/** Sticky header bar that gains a hairline shadow once the page scrolls. */
export function HeaderFrame({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      className={`sticky top-0 z-40 bg-surface/90 backdrop-blur-md transition-shadow duration-300 ${
        scrolled
          ? "shadow-[0_1px_0_var(--color-line),0_8px_24px_-12px_rgb(0_0_0/0.12)]"
          : "shadow-[0_1px_0_var(--color-line)]"
      }`}
    >
      {children}
    </header>
  );
}

const iconBtn =
  "relative grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-mist";

export function SearchButton() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useOverlay(open, close);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  return (
    <>
      <button type="button" aria-label="Search" onClick={() => setOpen(true)} className={iconBtn}>
        <Search size={19} strokeWidth={1.75} />
      </button>
      {/* Portaled to <body>: the header's backdrop-blur would otherwise trap a fixed overlay inside it. */}
      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 text-ink"
            role="dialog"
            aria-modal="true"
            aria-label="Search products"
          >
            <button
              type="button"
              aria-label="Close search"
              className="absolute inset-0 h-full w-full animate-fade-in bg-ink/30 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <div className="relative animate-fade-up bg-surface px-4 py-8 shadow-xl sm:px-8">
              <form
                className="mx-auto flex max-w-3xl items-center gap-3 border-b border-ink pb-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const q = input.current?.value.trim();
                  setOpen(false);
                  router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
                }}
              >
                <Search size={22} strokeWidth={1.5} className="shrink-0 text-stone" />
                <input
                  ref={input}
                  name="q"
                  type="search"
                  enterKeyHint="search"
                  aria-label="Search products"
                  placeholder="Search shirts, panjabi, hoodies…"
                  className="w-full bg-transparent font-display text-2xl outline-none placeholder:text-stone/70 md:text-3xl"
                />
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setOpen(false)}
                  className={iconBtn}
                >
                  <X size={20} strokeWidth={1.75} />
                </button>
              </form>
              <div className="mx-auto mt-5 flex max-w-3xl flex-wrap gap-2 text-sm">
                <span className="mr-1 py-2 text-stone">Popular:</span>
                {["Panjabi", "Linen", "Hoodie", "Oxford"].map((t) => (
                  <button
                    key={t}
                    type="button"
                    className="chip"
                    onClick={() => {
                      setOpen(false);
                      router.push(`/shop?q=${encodeURIComponent(t)}`);
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export function WishlistLink() {
  const { list } = useWishlist();
  return (
    <Link
      href="/wishlist"
      aria-label={`Wishlist, ${list.length} items`}
      className={`${iconBtn} hidden sm:grid`}
    >
      <Heart size={19} strokeWidth={1.75} />
      {list.length > 0 && <Badge n={list.length} />}
    </Link>
  );
}

export function Badge({ n }: { n: number }) {
  return (
    <span className="absolute top-0.5 right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[10px] font-bold text-surface tabular-nums">
      {n}
    </span>
  );
}

export function MobileMenu({ nav }: { nav: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const close = useCallback(() => setOpen(false), []);
  useOverlay(open, close);

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`${iconBtn} lg:hidden`}
      >
        <Menu size={21} strokeWidth={1.75} />
      </button>
      {/* Portaled to <body>: the header's backdrop-blur would otherwise trap a fixed overlay inside it. */}
      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[60] text-ink lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <button
              type="button"
              aria-label="Close menu"
              className="absolute inset-0 h-full w-full animate-fade-in bg-ink/40"
              onClick={() => setOpen(false)}
            />
            <nav
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a")) setOpen(false);
              }}
              aria-label="Mobile"
              className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm animate-[drawer-left_0.4s_var(--ease-out-soft)_both] flex-col overflow-y-auto overscroll-contain bg-surface p-6 shadow-xl"
            >
              <div className="mb-8 flex items-center justify-between">
                <span className="font-display text-2xl">Menu</span>
                <button
                  type="button"
                  autoFocus
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                  className={iconBtn}
                >
                  <X size={20} strokeWidth={1.75} />
                </button>
              </div>
              <ul className="space-y-1">
                {nav.map((n) => (
                  <li key={n.href}>
                    <div className="flex items-center">
                      <Link
                        href={n.href}
                        className="flex-1 rounded-xl px-3 py-3 font-display text-2xl hover:bg-canvas"
                      >
                        {n.label}
                      </Link>
                      {n.groups.length > 0 && (
                        <button
                          type="button"
                          aria-label={`${expanded === n.href ? "Hide" : "Show"} ${n.label} categories`}
                          aria-expanded={expanded === n.href}
                          onClick={() => setExpanded((e) => (e === n.href ? null : n.href))}
                          className={iconBtn}
                        >
                          <ChevronDown
                            size={20}
                            strokeWidth={1.75}
                            className={`transition-transform duration-300 ${
                              expanded === n.href ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                      )}
                    </div>
                    {expanded === n.href && (
                      <ul className="mb-2 ml-3 animate-fade-in border-l border-line pl-3">
                        {n.groups.map((g) => (
                          <li key={g.slug}>
                            <Link
                              href={`/c/${g.slug}`}
                              className="block rounded-lg px-3 py-2.5 text-[15px] font-semibold hover:bg-canvas"
                            >
                              {g.name}
                            </Link>
                            {g.children.length > 0 && (
                              <ul className="mb-1 flex flex-wrap gap-2 px-3 pb-2">
                                {g.children.map((c) => (
                                  <li key={c.slug}>
                                    <Link href={`/c/${c.slug}`} className="chip">
                                      {c.name}
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-auto flex gap-3 px-3 pt-8 text-sm">
                <Link href="/wishlist" className="btn btn-light flex-1">
                  Wishlist
                </Link>
                <Link href="/account" className="btn btn-dark flex-1">
                  Account
                </Link>
              </div>
            </nav>
          </div>,
          document.body,
        )}
    </>
  );
}
