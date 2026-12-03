import { ShoppingBag, User } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { cartCount } from "@feeror/core";
import { Logo } from "@feeror/ui/logo";
import { readAvailableCart } from "@/lib/cart";
import { cachedCategories } from "@/lib/data";
import { getUser } from "@/lib/session";
import {
  Badge,
  HeaderFrame,
  MobileMenu,
  NavLink,
  SearchButton,
  WishlistLink,
} from "./header-client";

const nav = [
  { label: "New in", href: "/shop" },
  { label: "Men", href: "/shop?gender=men" },
  { label: "Women", href: "/shop?gender=women" },
  { label: "Kids", href: "/c/kids" },
  { label: "Panjabi", href: "/c/panjabi" },
  { label: "Outerwear", href: "/c/outerwear" },
];

const iconBtn =
  "relative grid h-10 w-10 place-items-center rounded-full text-ink transition-colors hover:bg-mist";

async function BagLink() {
  const count = cartCount(await readAvailableCart());
  return (
    <Link href="/bag" aria-label={`Bag, ${count} items`} className={iconBtn}>
      <ShoppingBag size={19} strokeWidth={1.75} />
      {count > 0 && <Badge n={count} />}
    </Link>
  );
}

async function AccountText() {
  const user = await getUser();
  return (
    <Link href={user ? "/account" : "/sign-in"} className="hover:text-ink">
      {user ? `Hi, ${user.name.split(" ")[0]}` : "Sign in"}
    </Link>
  );
}

async function AccountIcon() {
  const user = await getUser();
  return (
    <Link
      href={user ? "/account" : "/sign-in"}
      aria-label={user ? "Your account" : "Sign in"}
      className={iconBtn}
    >
      <User size={19} strokeWidth={1.75} />
      {user && (
        <span className="absolute right-2 bottom-2 h-2 w-2 rounded-full bg-success ring-2 ring-surface" />
      )}
    </Link>
  );
}

const iconFallback = <span className="h-10 w-10" />;

export async function SiteHeader() {
  const categories = (await cachedCategories()).map((c) => ({ name: c.name, slug: c.slug }));
  return (
    <>
      <div className="bg-canvas text-[13px] text-ink/70">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 sm:px-8">
          <span className="hidden sm:inline">Dhaka, Bangladesh</span>
          <p className="mx-auto sm:mx-0">
            <span className="font-semibold text-ink">Cash on Delivery</span> in all 64 districts
          </p>
          <div className="hidden items-center gap-4 sm:flex">
            <Link href="/account" className="hover:text-ink">
              Track order
            </Link>
            <span className="h-3 w-px bg-ink/20" />
            <Suspense fallback={<span>Sign in</span>}>
              <AccountText />
            </Suspense>
          </div>
        </div>
      </div>
      <HeaderFrame>
        <div className="mx-auto grid h-[68px] max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-8 lg:grid-cols-[auto_1fr_auto]">
          <div className="flex items-center gap-1 lg:gap-0">
            <MobileMenu nav={nav} categories={categories} />
            <div className="lg:hidden">
              <SearchButton />
            </div>
            <Link href="/" aria-label="Feeror home" className="hidden lg:block">
              <Logo className="h-10 w-auto" />
            </Link>
          </div>
          <Link href="/" aria-label="Feeror home" className="lg:hidden">
            <Logo className="h-9 w-auto" />
          </Link>
          <nav aria-label="Main" className="hidden justify-center gap-9 lg:flex">
            <Suspense
              fallback={nav.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="py-2 text-[15px] font-medium text-ink/80"
                >
                  {item.label}
                </Link>
              ))}
            >
              {nav.map((item) => (
                <NavLink key={item.label} {...item} />
              ))}
            </Suspense>
          </nav>
          <div className="flex items-center justify-end gap-0.5">
            <div className="hidden lg:block">
              <SearchButton />
            </div>
            <div className="hidden sm:block">
              <Suspense fallback={iconFallback}>
                <AccountIcon />
              </Suspense>
            </div>
            <WishlistLink />
            <Suspense fallback={iconFallback}>
              <BagLink />
            </Suspense>
          </div>
        </div>
      </HeaderFrame>
    </>
  );
}
