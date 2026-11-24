import Link from "next/link";
import { cacheLife } from "next/cache";
import { Logo } from "@ferror/ui/logo";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "New In", href: "/shop" },
      { label: "Men", href: "/shop?gender=men" },
      { label: "Women", href: "/shop?gender=women" },
      { label: "Panjabi", href: "/c/panjabi" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Track order", href: "/account" },
      { label: "Delivery", href: "/shop" },
      { label: "Exchanges", href: "/shop" },
      { label: "Size guide", href: "/shop" },
    ],
  },
];

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-bone">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo tone="light" className="h-6 w-auto" />
          <p className="mt-4 max-w-xs text-sm text-bone/60">
            Considered essentials, forged for every day. Designed in Dhaka.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="mb-3 text-xs tracking-widest text-bone/50 uppercase">{col.title}</p>
            <ul className="space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-bone/80 hover:text-bone">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-bone/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-bone/50 sm:px-8">
          © <CurrentYear /> Ferror. Cash on Delivery · bKash · Cards
        </p>
      </div>
    </footer>
  );
}
