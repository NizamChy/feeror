import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getOrderByNumber } from "@ferror/core/checkout";
import { formatPrice } from "@ferror/ui/money";
import { placedOrders } from "@/lib/cart";
import { getUser } from "@/lib/session";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

export default function OrderPage({ params }: PageProps<"/order/[number]">) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-8">
      <Suspense fallback={<p className="text-stone">Loading your order…</p>}>
        <OrderDetails params={params} />
      </Suspense>
    </div>
  );
}

async function OrderDetails({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const [order, mine, user] = await Promise.all([getOrderByNumber(number), placedOrders(), getUser()]);
  // Only the browser that placed the order, or its signed-in owner, may view it.
  if (!order || !(mine.includes(order.number) || (user && order.userId === user.id))) notFound();

  const a = order.shippingAddress;
  return (
    <>
      <p className="text-xs tracking-[0.3em] text-oxide uppercase">Thank you</p>
      <h1 className="mt-3 font-display text-4xl">Your order is placed.</h1>
      <p className="mt-4 text-iron">
        Order <span className="font-medium text-ink">{order.number}</span>. We&apos;ll call{" "}
        {a.phone} to confirm, then dispatch within 24 hours. Please keep{" "}
        <span className="font-medium text-ink">{formatPrice(order.total)}</span> ready in cash.
      </p>

      <div className="mt-10 grid gap-8 border-t border-line pt-8 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs tracking-widest text-stone uppercase">Delivering to</p>
          <p>{a.fullName}</p>
          <p className="text-iron">
            {a.line1}, {a.area}
            <br />
            {a.district}, {a.division}
          </p>
        </div>
        <div>
          <p className="mb-2 text-xs tracking-widest text-stone uppercase">Payment</p>
          <p>Cash on Delivery</p>
        </div>
      </div>

      <ul className="mt-8 divide-y divide-line border-y border-line text-sm">
        {order.items.map((i) => (
          <li key={i.id} className="flex justify-between py-3">
            <span>
              {i.productTitle} <span className="text-stone">· {i.variantLabel} × {i.quantity}</span>
            </span>
            <span className="tabular-nums">{formatPrice(i.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-4 ml-auto max-w-xs space-y-1 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Delivery</dt>
          <dd className="tabular-nums">{order.shippingFee ? formatPrice(order.shippingFee) : "Free"}</dd>
        </div>
        <div className="flex justify-between font-medium">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatPrice(order.total)}</dd>
        </div>
      </dl>

      <Link
        href="/shop"
        className="mt-12 inline-block bg-ink px-8 py-4 text-sm tracking-widest text-bone uppercase hover:bg-oxide"
      >
        Continue shopping
      </Link>
    </>
  );
}
