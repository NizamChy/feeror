import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { db, desc, eq, schema } from "@ferror/db";
import { formatPrice } from "@ferror/ui/money";
import { getUser } from "@/lib/session";
import { SignOutButton } from "./sign-out-button";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

const STATUS_LABEL: Record<string, string> = {
  pending: "Awaiting confirmation",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
};

export default function AccountPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-8">
      <Suspense fallback={<p className="text-stone">Loading…</p>}>
        <Account />
      </Suspense>
    </div>
  );
}

async function Account() {
  const user = await getUser();
  if (!user) redirect("/sign-in");

  const orders = await db.query.orders.findMany({
    where: eq(schema.orders.userId, user.id),
    orderBy: desc(schema.orders.createdAt),
    with: { items: { columns: { id: true, quantity: true } } },
    limit: 50,
  });

  return (
    <>
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-4xl">Hello, {user.name.split(" ")[0]}</h1>
          <p className="mt-2 text-sm text-stone">{user.email}</p>
        </div>
        <SignOutButton />
      </div>

      <h2 className="mt-12 mb-4 text-xs tracking-widest uppercase">Your orders</h2>
      {orders.length === 0 ? (
        <p className="border-y border-line py-10 text-center text-stone">
          No orders yet.{" "}
          <Link href="/shop" className="text-ink underline underline-offset-4">
            Start shopping
          </Link>
        </p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/order/${o.number}`} className="flex flex-wrap items-center justify-between gap-2 py-4 text-sm hover:bg-paper">
                <span className="font-medium">{o.number}</span>
                <span className="text-stone">{o.createdAt.toLocaleDateString("en-GB", { dateStyle: "medium" })}</span>
                <span>{o.items.reduce((n, i) => n + i.quantity, 0)} items</span>
                <span className={o.status === "cancelled" ? "text-oxide" : ""}>{STATUS_LABEL[o.status]}</span>
                <span className="tabular-nums">{formatPrice(o.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
