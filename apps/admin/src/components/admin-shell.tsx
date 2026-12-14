"use client";

import Form from "next/form";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Boxes,
  FolderTree,
  LayoutDashboard,
  Menu,
  Newspaper,
  Search,
  Settings,
  ShoppingBag,
  Shirt,
  TicketPercent,
  Undo2,
  UserCog,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@feeror/ui/logo";
import { NavLink } from "./nav-link";
import { NavProgress } from "./nav-progress";
import { SignOutButton } from "./sign-out-button";
import { initials } from "./ui";

type NavItem = { label: string; href: string; icon: LucideIcon };

const navGroups: { label: string; items: NavItem[] }[] = [
  { label: "Overview", items: [{ label: "Dashboard", href: "/", icon: LayoutDashboard }] },
  {
    label: "Catalog",
    items: [
      { label: "Products", href: "/products", icon: Shirt },
      { label: "Categories", href: "/categories", icon: FolderTree },
      { label: "Inventory", href: "/inventory", icon: Boxes },
    ],
  },
  {
    label: "Sales",
    items: [
      { label: "Orders", href: "/orders", icon: ShoppingBag },
      { label: "Customers", href: "/customers", icon: Users },
    ],
  },
  {
    label: "Coming next",
    items: [
      { label: "Returns", href: "/returns", icon: Undo2 },
      { label: "Coupons", href: "/coupons", icon: TicketPercent },
      { label: "Content", href: "/content", icon: Newspaper },
      { label: "Staff", href: "/staff", icon: UserCog },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

const allItems = navGroups.flatMap((g) => g.items);

function currentLabel(pathname: string) {
  if (pathname === "/") return "Dashboard";
  return allItems.find((i) => i.href !== "/" && pathname.startsWith(i.href))?.label ?? "Admin";
}

function SidebarBody({
  user,
  onNavigate,
}: {
  user: { name: string; email: string; role: string };
  onNavigate?: () => void;
}) {
  return (
    <>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
        {navGroups.map((g) => (
          <div key={g.label} className="mb-6">
            <p className="mb-1.5 px-3.5 text-xs font-medium text-stone">{g.label}</p>
            <ul className="space-y-0.5">
              {g.items.map((item) => (
                <li key={item.href}>
                  <NavLink href={item.href} icon={item.icon} onNavigate={onNavigate}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-line p-3">
        <div className="flex items-center gap-3 rounded-2xl bg-canvas p-2.5">
          <span
            aria-hidden
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-xs font-semibold text-surface"
          >
            {initials(user.name)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium" title={user.email}>
              {user.name}
            </span>
            <span className="block text-xs text-stone capitalize">{user.role}</span>
          </span>
          <SignOutButton />
        </div>
      </div>
    </>
  );
}

export function AdminShell({
  user,
  storeUrl,
  children,
}: {
  user: { name: string; email: string; role: string };
  storeUrl: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  // "closing" keeps the drawer mounted long enough to play its exit animation.
  const [drawer, setDrawer] = useState<"closed" | "open" | "closing">("closed");
  const menuButton = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const open = drawer === "open";
  const close = useCallback(() => setDrawer((d) => (d === "open" ? "closing" : d)), []);
  const openDrawer = () => setDrawer("open");

  // Unmount once the exit animation has played (re-opening cancels it).
  useEffect(() => {
    if (drawer !== "closing") return;
    const t = window.setTimeout(() => setDrawer("closed"), 220);
    return () => window.clearTimeout(t);
  }, [drawer]);

  // Close when the route changes (link, back/forward) …
  const [shownFor, setShownFor] = useState(pathname);
  if (shownFor !== pathname) {
    setShownFor(pathname);
    if (drawer === "open") setDrawer("closing");
  }

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = { overflow: root.style.overflow, paddingRight: root.style.paddingRight };
    const gap = window.innerWidth - root.clientWidth;
    root.style.overflow = "hidden";
    if (gap > 0) root.style.paddingRight = `${gap}px`;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      // Keep Tab inside the drawer while it is open.
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])',
      );
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    // … and when the window grows to desktop width, where the drawer is hidden.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => desktop.matches && close();
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    const button = menuButton.current;
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
      root.style.overflow = prev.overflow;
      root.style.paddingRight = prev.paddingRight;
      button?.focus({ preventScroll: true });
    };
  }, [open, close]);

  return (
    <div className="min-h-screen bg-canvas lg:pl-64 print:bg-white print:pl-0">
      <Suspense fallback={null}>
        <NavProgress />
      </Suspense>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface lg:flex print:hidden">
        <Link
          href="/"
          className="flex h-16 shrink-0 items-center px-6"
          aria-label="Feeror admin home"
        >
          <Logo className="h-10 w-auto" />
        </Link>
        <SidebarBody user={user} />
      </aside>

      {/* Mobile drawer. Portaled to <body> so no ancestor (transforms, filters, the page
          transition) can trap its fixed positioning or stacking. */}
      {drawer !== "closed" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] text-ink lg:hidden print:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div
              aria-hidden
              onClick={close}
              className={`absolute inset-0 h-full w-full bg-ink/40 backdrop-blur-[2px] ${open ? "animate-fade-in" : "animate-fade-out"}`}
            />
            <aside
              ref={panel}
              className={`absolute inset-y-0 left-0 flex h-full w-72 max-w-[85vw] flex-col overscroll-contain bg-surface shadow-xl ${
                open ? "animate-drawer-left" : "animate-drawer-left-out"
              }`}
            >
              <div className="flex h-16 shrink-0 items-center justify-between px-5">
                <Logo className="h-10 w-auto" />
                <button
                  type="button"
                  autoFocus
                  onClick={close}
                  aria-label="Close menu"
                  className="grid h-9 w-9 place-items-center rounded-full text-iron transition-[background-color,transform] hover:bg-canvas active:scale-90"
                >
                  <X size={18} strokeWidth={1.75} aria-hidden />
                </button>
              </div>
              <SidebarBody user={user} onNavigate={close} />
            </aside>
          </div>,
          document.body,
        )}

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-canvas/85 px-4 backdrop-blur-md sm:px-6 lg:px-8 print:hidden">
          <button
            ref={menuButton}
            type="button"
            onClick={openDrawer}
            aria-label="Open menu"
            aria-expanded={open}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-iron transition-[border-color,transform] hover:border-ink active:scale-90 lg:hidden"
          >
            <Menu size={18} strokeWidth={1.75} aria-hidden />
          </button>
          <span className="truncate text-sm font-medium md:hidden">{currentLabel(pathname)}</span>
          <Form action="/orders" role="search" className="relative hidden w-full max-w-sm md:block">
            <Search
              size={16}
              strokeWidth={1.75}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-stone"
            />
            <input
              name="q"
              type="search"
              aria-label="Search orders"
              placeholder="Search orders by number, phone or name"
              className="field !rounded-full !py-2.5 !pl-10"
            />
          </Form>
          <a
            href={storeUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-light ml-auto shrink-0 !px-4 !py-2.5 !text-[13px]"
          >
            View store
            <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden />
          </a>
        </header>
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10 print:p-0">{children}</main>
      </div>
    </div>
  );
}
