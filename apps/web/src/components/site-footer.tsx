import { Facebook, HandCoins, Mail, Phone, RefreshCcw, Ruler, Truck } from "lucide-react";
import Link from "next/link";
import { cacheLife } from "next/cache";
import { storeContact } from "@feeror/core/contact";
import { Logo } from "@feeror/ui/logo";

const contactLinks = [
  { icon: Phone, label: storeContact.phoneDisplay, href: `tel:${storeContact.phone}` },
  { icon: Mail, label: storeContact.email, href: `mailto:${storeContact.email}` },
  { icon: Facebook, label: "Feeror on Facebook", href: storeContact.facebook, external: true },
];

const promises = [
  { icon: HandCoins, title: "Cash on Delivery", body: "Pay at your door, in all 64 districts" },
  { icon: Truck, title: "Free delivery in Dhaka", body: "On orders over ৳2,500, 1–2 days" },
  { icon: RefreshCcw, title: "7-day exchange", body: "Wrong size? We'll swap it" },
  { icon: Ruler, title: "Honest sizing", body: "Every product has a measured size guide" },
];

const columns = [
  {
    title: "Shop",
    links: [
      { label: "New in", href: "/shop" },
      { label: "Men", href: "/shop?gender=men" },
      { label: "Women", href: "/shop?gender=women" },
      { label: "Kids", href: "/c/kids" },
      { label: "Panjabi", href: "/c/panjabi" },
      { label: "Outerwear", href: "/c/outerwear" },
    ],
  },
  {
    title: "Categories",
    links: [
      { label: "Shirts", href: "/c/shirts" },
      { label: "T-shirts", href: "/c/t-shirts" },
      { label: "Trousers", href: "/c/trousers" },
      { label: "Kurti", href: "/c/kurti" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Track your order", href: "/account" },
      { label: "Your account", href: "/account" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Your bag", href: "/bag" },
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
    <footer className="mt-24">
      <section aria-label="Our promises" className="border-y border-line bg-surface">
        <ul className="mx-auto grid max-w-7xl gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {promises.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex items-start gap-4 bg-surface px-4 py-7 sm:px-8">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-canvas">
                <Icon size={20} strokeWidth={1.6} />
              </span>
              <div>
                <p className="font-semibold">{title}</p>
                <p className="mt-0.5 text-sm text-stone">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="overflow-hidden bg-ink text-surface">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 pt-16 pb-10 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo tone="light" className="h-11 w-auto" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-surface/60">
              Considered everyday clothing in honest fabrics, designed and made in Bangladesh.
            </p>
            <p className="mt-6 text-sm text-surface/60">
              Cash on Delivery across Bangladesh. bKash and cards coming soon.
            </p>
            <ul aria-label="Contact us" className="mt-6 space-y-2.5 text-[15px]">
              {contactLinks.map(({ icon: Icon, label, href, external }) => (
                <li key={href}>
                  <a
                    href={href}
                    {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                    className="inline-flex items-center gap-2.5 text-surface/70 transition-colors hover:text-surface"
                  >
                    <Icon size={16} strokeWidth={1.6} aria-hidden />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <p className="mb-4 font-display text-xl">{col.title}</p>
              <ul className="space-y-2.5 text-[15px]">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-surface/70 transition-colors hover:text-surface"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mx-auto max-w-7xl border-t border-surface/10 px-4 py-5 text-center text-sm text-surface/50 sm:px-8">
          © <CurrentYear /> Feeror. All rights reserved. Photography from Unsplash,{" "}
          <Link href="/credits" className="underline underline-offset-4 hover:text-surface">
            see credits
          </Link>
          .
        </div>
        <p
          aria-hidden
          className="-mb-[0.22em] text-center font-display text-[27vw] leading-[0.8] font-semibold tracking-tight text-surface/95 select-none"
        >
          Feeror
        </p>
      </div>
    </footer>
  );
}
