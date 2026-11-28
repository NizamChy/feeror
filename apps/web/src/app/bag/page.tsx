import type { Metadata } from "next";
import Image from "next/image";
import { ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { computeTotals, SHIPPING } from "@ferror/core";
import { formatPrice } from "@ferror/ui/money";
import { updateCartQtyAction } from "@/app/actions";
import { readCartItems } from "@/lib/cart";

export const metadata: Metadata = { title: "Your bag", robots: { index: false } };

export default function BagPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <h1 className="mb-10 font-display text-[clamp(2.4rem,5vw,3.6rem)] leading-none">Your bag</h1>
      <Suspense fallback={<p className="text-stone">Loading your bag…</p>}>
        <BagContents />
      </Suspense>
    </div>
  );
}

async function BagContents() {
  const items = await readCartItems();
  if (items.length === 0) {
    return (
      <div className="rounded-[28px] bg-surface px-6 py-20 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-canvas">
          <ShoppingBag size={26} strokeWidth={1.5} />
        </span>
        <p className="mt-5 font-display text-3xl">Your bag is empty</p>
        <p className="mt-2 text-stone">
          Pick something off the rail and it will wait for you here.
        </p>
        <Link href="/shop" className="btn btn-dark mt-7">
          Start shopping
        </Link>
      </div>
    );
  }

  const insideDhaka = computeTotals(
    items.map((i) => ({ unitPrice: i.unitPrice, quantity: i.quantity })),
    "Dhaka",
  );
  const toFree = SHIPPING.freeInsideDhakaFrom - insideDhaka.subtotal;

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_320px]">
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.variantId} className="flex gap-4 rounded-2xl bg-surface p-3 sm:gap-5">
            <Link
              href={`/p/${item.slug}`}
              className="relative h-32 w-24 shrink-0 overflow-hidden rounded-xl bg-canvas sm:h-36 sm:w-28"
            >
              {item.image && (
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="112px"
                  className="object-contain p-1.5"
                />
              )}
            </Link>
            <div className="flex flex-1 flex-col py-1 pr-1">
              <div className="flex justify-between gap-4">
                <div>
                  <Link
                    href={`/p/${item.slug}`}
                    className="font-display text-lg leading-snug hover:underline"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-1 text-sm text-stone">{item.label}</p>
                </div>
                <p className="font-semibold tabular-nums">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-4 pt-3 text-sm">
                <form
                  action={updateCartQtyAction}
                  className="flex items-center rounded-full border border-line"
                >
                  <input type="hidden" name="variantId" value={item.variantId} />
                  <button
                    name="quantity"
                    value={item.quantity - 1}
                    className="grid h-9 w-9 place-items-center rounded-full hover:bg-canvas"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="w-8 text-center tabular-nums">{item.quantity}</span>
                  <button
                    name="quantity"
                    value={item.quantity + 1}
                    disabled={item.quantity >= Math.min(10, item.stock)}
                    className="grid h-9 w-9 place-items-center rounded-full hover:bg-canvas disabled:text-stone/40"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </form>
                <form action={updateCartQtyAction}>
                  <input type="hidden" name="variantId" value={item.variantId} />
                  <button
                    name="quantity"
                    value="0"
                    className="flex items-center gap-1.5 text-stone hover:text-oxide"
                  >
                    <Trash2 size={15} strokeWidth={1.75} /> Remove
                  </button>
                </form>
                {item.quantity > item.stock && (
                  <span className="text-oxide">Only {item.stock} left; reduce quantity</span>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <aside className="h-fit rounded-[24px] bg-surface p-6 lg:sticky lg:top-24">
        <p className="mb-5 font-display text-2xl">Summary</p>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(insideDhaka.subtotal)}</dd>
          </div>
          <div className="flex justify-between text-stone">
            <dt>Delivery</dt>
            <dd>Calculated at checkout</dd>
          </div>
        </dl>
        <p className="mt-4 rounded-xl bg-canvas px-3 py-2.5 text-xs text-ink/70">
          {toFree > 0
            ? `Add ${formatPrice(toFree)} more for free delivery inside Dhaka.`
            : "You qualify for free delivery inside Dhaka."}
        </p>
        <Link href="/checkout" className="btn btn-dark mt-6 h-13 w-full">
          Go to checkout
        </Link>
      </aside>
    </div>
  );
}
