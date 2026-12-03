import type { Metadata } from "next";
import { Package } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { db, desc, eq, schema } from "@feeror/db";
import { formatPrice } from "@feeror/ui/money";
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
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-[28px] bg-surface p-6 md:p-8">
        <div className="flex items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-ink font-display text-xl text-surface">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
          <div>
            <h1 className="font-display text-3xl md:text-4xl">Hello, {user.name.split(" ")[0]}</h1>
            <p className="mt-1 text-sm text-stone">{user.email}</p>
          </div>
        </div>
        <SignOutButton />
      </div>

      <h2 className="mt-12 mb-5 font-display text-2xl">Your orders</h2>
      {orders.length === 0 ? (
        <div className="rounded-[24px] bg-surface px-6 py-14 text-center">
          <Package size={28} strokeWidth={1.5} className="mx-auto text-stone" />
          <p className="mt-4 text-stone">
            No orders yet. Your orders and their delivery status will show here.
          </p>
          <Link href="/shop" className="btn btn-dark mt-6">
            Start shopping
          </Link>
        </div>
      ) : (
        <ul className="space-y-2">
          {orders.map((o) => (
            <li key={o.id}>
              <Link
                href={`/order/${o.number}`}
                className="grid grid-cols-2 items-center gap-2 rounded-2xl bg-surface px-5 py-4 text-sm transition hover:ring-1 hover:ring-ink sm:grid-cols-[1.2fr_1fr_0.7fr_1.2fr_0.8fr]"
              >
                <span className="font-semibold">{o.number}</span>
                <span className="text-stone">
                  {o.createdAt.toLocaleDateString("en-GB", {
                    dateStyle: "medium",
                    timeZone: "Asia/Dhaka",
                  })}
                </span>
                <span>{o.items.reduce((n, i) => n + i.quantity, 0)} items</span>
                <span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      o.status === "cancelled" || o.status === "returned"
                        ? "bg-oxide/10 text-oxide"
                        : o.status === "delivered"
                          ? "bg-success/10 text-success"
                          : "bg-canvas"
                    }`}
                  >
                    {STATUS_LABEL[o.status]}
                  </span>
                </span>
                <span className="text-right font-semibold tabular-nums">
                  {formatPrice(o.total)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
