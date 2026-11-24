import Link from "next/link";
import { Suspense } from "react";
import { cartCount } from "@ferror/core";
import { Logo } from "@ferror/ui/logo";
import { readCart } from "@/lib/cart";
import { getUser } from "@/lib/session";

const nav = [
  { label: "New In", href: "/shop" },
  { label: "Men", href: "/shop?gender=men" },
  { label: "Women", href: "/shop?gender=women" },
  { label: "Panjabi", href: "/c/panjabi" },
  { label: "Outerwear", href: "/c/outerwear" },
];

async function BagLink() {
  const count = cartCount(await readCart());
  return (
    <Link href="/bag" className="hover:text-oxide">
      Bag ({count})
    </Link>
  );
}

async function AccountLink() {
  const user = await getUser();
  return (
    <Link href={user ? "/account" : "/sign-in"} className="hover:text-oxide">
      {user ? user.name.split(" ")[0] : "Sign in"}
    </Link>
  );
}

export function SiteHeader() {
  return (
    <>
      <div className="bg-ink py-2 text-center text-[11px] tracking-widest text-bone uppercase">
        Free delivery inside Dhaka on orders over ৳2,500 · Cash on Delivery nationwide
      </div>
      <header className="sticky top-0 z-30 border-b border-line bg-bone/90 backdrop-blur">
        <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-8">
          <nav className="hidden gap-6 text-sm lg:flex">
            {nav.map((item) => (
              <Link key={item.label} href={item.href} className="hover:text-oxide">
                {item.label}
              </Link>
            ))}
          </nav>
          <Link href="/shop" className="text-sm lg:hidden">
            Shop
          </Link>
          <Link href="/" aria-label="Ferror home">
            <Logo className="h-[18px] w-auto sm:h-5" />
          </Link>
          <div className="flex justify-end gap-4 text-sm sm:gap-6">
            <Link href="/shop" className="hidden hover:text-oxide sm:inline">
              Search
            </Link>
            <Suspense fallback={<span className="text-stone">Account</span>}>
              <AccountLink />
            </Suspense>
            <Suspense fallback={<span>Bag</span>}>
              <BagLink />
            </Suspense>
          </div>
        </div>
      </header>
    </>
  );
}
