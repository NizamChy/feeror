import Link from "next/link";
import { Logo } from "@ferror/ui/logo";
import { requireRole } from "@/lib/auth";
import { storefrontUrl } from "@/lib/storefront";
import { NavLink } from "@/components/nav-link";
import { SignOutButton } from "@/components/sign-out-button";

const navGroups = [
  { label: "Overview", items: [{ label: "Dashboard", href: "/" }] },
  {
    label: "Catalog",
    items: [
      { label: "Products", href: "/products" },
      { label: "Categories", href: "/categories" },
      { label: "Inventory", href: "/inventory" },
    ],
  },
  {
    label: "Sales",
    items: [
      { label: "Orders", href: "/orders" },
      { label: "Customers", href: "/customers" },
    ],
  },
  {
    label: "Coming next",
    items: [
      { label: "Returns", href: "/returns" },
      { label: "Coupons", href: "/coupons" },
      { label: "Content", href: "/content" },
      { label: "Staff", href: "/staff" },
      { label: "Settings", href: "/settings" },
    ],
  },
];

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("staff");

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-ink text-bone md:flex">
        <Link href="/" className="flex h-16 items-center gap-2 border-b border-bone/10 px-5">
          <Logo tone="light" className="h-4 w-auto" />
          <span className="text-[10px] tracking-widest text-bone/50 uppercase">Admin</span>
        </Link>
        <nav className="flex-1 overflow-y-auto px-3 py-4 text-sm">
          {navGroups.map((g) => (
            <div key={g.label} className="mb-5">
              <p className="mb-1 px-2 text-[10px] tracking-widest text-bone/40 uppercase">{g.label}</p>
              {g.items.map((item) => (
                <NavLink key={item.href} href={item.href}>
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <a
          href={storefrontUrl()}
          target="_blank"
          rel="noreferrer"
          className="border-t border-bone/10 px-5 py-4 text-xs text-bone/60 hover:text-bone"
        >
          View storefront ↗
        </a>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col bg-paper">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-line bg-white px-6">
          <form action="/orders" className="w-full max-w-md">
            <input
              name="q"
              type="search"
              placeholder="Search orders by number or phone…"
              className="w-full rounded border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-ink"
            />
          </form>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-right sm:block">
              <span className="block leading-tight">{user.name}</span>
              <span className="block text-xs text-stone capitalize">{user.role}</span>
            </span>
            <SignOutButton />
          </div>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
