import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import { Logo } from "@ferror/ui/logo";
import "./globals.css";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Ferror Admin", template: "%s · Ferror Admin" },
  robots: { index: false, follow: false },
};

const navGroups = [
  { label: "Overview", items: ["Dashboard"] },
  { label: "Catalog", items: ["Products", "Categories", "Collections", "Inventory"] },
  { label: "Sales", items: ["Orders", "Returns", "Customers"] },
  { label: "Growth", items: ["Coupons", "Reviews", "Content"] },
  { label: "System", items: ["Staff", "Shipping", "Settings"] },
];

export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full">
        <aside className="hidden w-60 shrink-0 flex-col bg-ink text-bone md:flex">
          <div className="flex h-16 items-center gap-2 border-b border-bone/10 px-5">
            <Logo tone="light" className="h-4 w-auto" />
            <span className="text-[10px] tracking-widest text-bone/50 uppercase">Admin</span>
          </div>
          <nav className="flex-1 overflow-y-auto px-3 py-4 text-sm">
            {navGroups.map((g) => (
              <div key={g.label} className="mb-5">
                <p className="mb-1 px-2 text-[10px] tracking-widest text-bone/40 uppercase">
                  {g.label}
                </p>
                {g.items.map((item) => (
                  <Link
                    key={item}
                    href={item === "Dashboard" ? "/" : `/${item.toLowerCase()}`}
                    className="block rounded px-2 py-1.5 text-bone/80 hover:bg-bone/10 hover:text-bone"
                  >
                    {item}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 items-center justify-between border-b border-line bg-white px-6">
            <input
              type="search"
              placeholder="Search orders, products, customers…"
              className="w-full max-w-md rounded border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-ink"
            />
            <span className="ml-4 text-sm text-stone">Staff sign-in arrives in Phase 1</span>
          </header>
          <main className="flex-1 p-6">{children}</main>
        </div>
      </body>
    </html>
  );
}
