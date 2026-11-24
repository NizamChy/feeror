import type { Metadata } from "next";
import Image from "next/image";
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
      <h1 className="mb-10 font-display text-4xl">Your bag</h1>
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
      <div className="py-16 text-center">
        <p className="text-stone">Your bag is empty.</p>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-ink px-8 py-4 text-sm tracking-widest text-bone uppercase hover:bg-oxide"
        >
          Continue shopping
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
      <ul className="divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item.variantId} className="flex gap-4 py-5">
            <Link href={`/p/${item.slug}`} className="relative h-32 w-24 shrink-0 bg-paper">
              {item.image && <Image src={item.image} alt={item.title} fill sizes="96px" className="object-cover" />}
            </Link>
            <div className="flex flex-1 flex-col">
              <div className="flex justify-between gap-4">
                <div>
                  <Link href={`/p/${item.slug}`} className="hover:underline">
                    {item.title}
                  </Link>
                  <p className="mt-1 text-sm text-stone">{item.label}</p>
                </div>
                <p className="tabular-nums">{formatPrice(item.unitPrice * item.quantity)}</p>
              </div>
              <div className="mt-auto flex items-center gap-4 text-sm">
                <form action={updateCartQtyAction} className="flex items-center border border-line">
                  <input type="hidden" name="variantId" value={item.variantId} />
                  <button name="quantity" value={item.quantity - 1} className="px-3 py-1.5 hover:bg-paper" aria-label="Decrease quantity">
                    −
                  </button>
                  <span className="w-8 text-center tabular-nums">{item.quantity}</span>
                  <button
                    name="quantity"
                    value={item.quantity + 1}
                    disabled={item.quantity >= Math.min(10, item.stock)}
                    className="px-3 py-1.5 hover:bg-paper disabled:text-stone/40"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </form>
                <form action={updateCartQtyAction}>
                  <input type="hidden" name="variantId" value={item.variantId} />
                  <button name="quantity" value="0" className="text-stone underline underline-offset-4 hover:text-ink">
                    Remove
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

      <aside className="h-fit bg-paper p-6">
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
        <p className="mt-4 text-xs text-stone">
          {toFree > 0
            ? `Add ${formatPrice(toFree)} more for free delivery inside Dhaka.`
            : "You qualify for free delivery inside Dhaka."}
        </p>
        <Link
          href="/checkout"
          className="mt-6 block bg-ink py-4 text-center text-sm tracking-widest text-bone uppercase hover:bg-oxide"
        >
          Checkout
        </Link>
      </aside>
    </div>
  );
}
