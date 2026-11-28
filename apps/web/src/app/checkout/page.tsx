import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { readCartItems } from "@/lib/cart";
import { getUser } from "@/lib/session";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8">
      <h1 className="mb-10 font-display text-[clamp(2.4rem,5vw,3.6rem)] leading-none">Checkout</h1>
      <Suspense fallback={<p className="text-stone">Loading…</p>}>
        <Checkout />
      </Suspense>
    </div>
  );
}

async function Checkout() {
  const [items, user] = await Promise.all([readCartItems(), getUser()]);
  if (items.length === 0) redirect("/bag");
  return (
    <CheckoutForm
      items={items.map((i) => ({
        variantId: i.variantId,
        title: i.title,
        label: i.label,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        image: i.image,
      }))}
      defaults={{ fullName: user?.name ?? "", email: user?.email ?? "", phone: user?.phone ?? "" }}
    />
  );
}
