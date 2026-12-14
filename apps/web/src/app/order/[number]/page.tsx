import type { Metadata } from "next";
import { Check } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getOrderByNumber } from "@feeror/core/checkout";
import { storeContact } from "@feeror/core/contact";
import { formatPrice } from "@feeror/ui/money";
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
  const [order, mine, user] = await Promise.all([
    getOrderByNumber(number),
    placedOrders(),
    getUser(),
  ]);
  // Only the browser that placed the order, or its signed-in owner, may view it.
  if (!order || !(mine.includes(order.number) || (user && order.userId === user.id))) notFound();

  const a = order.shippingAddress;
  return (
    <>
      <span className="grid h-16 w-16 animate-fade-up place-items-center rounded-full bg-success text-surface">
        <Check size={30} strokeWidth={2.25} />
      </span>
      <h1 className="mt-6 font-display text-[clamp(2.4rem,5vw,3.4rem)] leading-none">
        Thank you, your order is placed.
      </h1>
      <p className="mt-4 text-iron">
        Order <span className="font-medium text-ink">{order.number}</span>. We&apos;ll call{" "}
        {a.phone} to confirm, then dispatch within 24 hours. Please keep{" "}
        <span className="font-medium text-ink">{formatPrice(order.total)}</span> ready in cash.
      </p>

      <div className="mt-10 grid gap-8 rounded-[24px] bg-surface p-6 sm:grid-cols-2 md:p-8">
        <div>
          <p className="mb-2 text-sm text-stone">Delivering to</p>
          <p>{a.fullName}</p>
          <p className="text-iron">
            {a.line1}, {a.area}
            <br />
            {a.district}, {a.division}
          </p>
        </div>
        <div>
          <p className="mb-2 text-sm text-stone">Payment</p>
          <p>Cash on Delivery</p>
        </div>
      </div>

      <ul className="mt-3 divide-y divide-line rounded-[24px] bg-surface px-6 text-sm md:px-8">
        {order.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-4 py-4">
            <span>
              <span className="font-medium">{i.productTitle}</span>{" "}
              <span className="text-stone">
                {i.variantLabel}, × {i.quantity}
              </span>
            </span>
            <span className="tabular-nums">{formatPrice(i.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <dl className="mt-5 ml-auto max-w-xs space-y-1.5 px-2 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Delivery</dt>
          <dd className="tabular-nums">
            {order.shippingFee ? formatPrice(order.shippingFee) : "Free"}
          </dd>
        </div>
        <div className="flex justify-between border-t border-line pt-2 text-base font-bold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatPrice(order.total)}</dd>
        </div>
      </dl>

      <p className="mt-10 text-sm text-iron">
        Questions about your order? Call{" "}
        <a
          href={`tel:${storeContact.phone}`}
          className="font-medium text-ink underline underline-offset-4"
        >
          {storeContact.phoneDisplay}
        </a>{" "}
        or email{" "}
        <a
          href={`mailto:${storeContact.email}`}
          className="font-medium text-ink underline underline-offset-4"
        >
          {storeContact.email}
        </a>
        .
      </p>

      <Link href="/shop" className="btn btn-dark mt-8">
        Continue shopping
      </Link>
    </>
  );
}
