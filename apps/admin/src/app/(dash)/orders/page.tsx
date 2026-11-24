import type { Metadata } from "next";
import Link from "next/link";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@ferror/core";
import { and, db, desc, eq, ilike, or, schema, sql } from "@ferror/db";
import { formatPrice } from "@ferror/ui/money";
import { requireRole } from "@/lib/auth";
import { card, formatDate, inputCls, PageHeader, StatusBadge, td, th } from "@/components/ui";

export const metadata: Metadata = { title: "Orders" };

const STATUSES = Object.keys(ORDER_STATUS_LABEL) as OrderStatus[];

export default async function OrdersPage({ searchParams }: PageProps<"/orders">) {
  await requireRole("staff");
  const sp = await searchParams;
  const status = STATUSES.find((s) => s === sp.status);
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 40) : "";

  const where = and(
    status ? eq(schema.orders.status, status) : undefined,
    q
      ? or(
          ilike(schema.orders.number, `%${q}%`),
          ilike(schema.orders.phone, `%${q.replace(/\D/g, "") || q}%`),
          sql`${schema.orders.shippingAddress}->>'fullName' ilike ${`%${q}%`}`,
        )
      : undefined,
  );

  const [orders, counts] = await Promise.all([
    db.query.orders.findMany({
      where,
      orderBy: desc(schema.orders.createdAt),
      limit: 100,
      with: { items: { columns: { quantity: true } } },
    }),
    db
      .select({ status: schema.orders.status, n: sql<number>`count(*)`.mapWith(Number) })
      .from(schema.orders)
      .groupBy(schema.orders.status),
  ]);
  const count = (s?: OrderStatus) =>
    s ? (counts.find((c) => c.status === s)?.n ?? 0) : counts.reduce((a, c) => a + c.n, 0);

  const tab = (s?: OrderStatus) =>
    `rounded px-3 py-1.5 text-sm ${status === s ? "bg-ink text-bone" : "bg-white border border-line hover:border-ink"}`;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Orders" description="Confirm COD orders by phone before packing." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link href="/orders" className={tab(undefined)}>
          All ({count()})
        </Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/orders?status=${s}`} className={tab(s)}>
            {ORDER_STATUS_LABEL[s]} ({count(s)})
          </Link>
        ))}
        <form className="ml-auto w-64">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Number, phone or name" className={inputCls} />
        </form>
      </div>

      <div className={`${card} overflow-x-auto`}>
        {orders.length === 0 ? (
          <p className="p-12 text-center text-sm text-stone">No orders found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-line">
              <tr>
                <th className={th}>Order</th>
                <th className={th}>Date</th>
                <th className={th}>Customer</th>
                <th className={th}>Items</th>
                <th className={th}>Payment</th>
                <th className={th}>Status</th>
                <th className={`${th} text-right`}>Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-paper">
                  <td className={td}>
                    <Link href={`/orders/${o.id}`} className="font-medium hover:underline">
                      {o.number}
                    </Link>
                  </td>
                  <td className={`${td} text-stone`}>{formatDate(o.createdAt)}</td>
                  <td className={td}>
                    {o.shippingAddress.fullName}
                    <span className="block text-xs text-stone">
                      {o.phone} · {o.shippingAddress.district}
                    </span>
                  </td>
                  <td className={td}>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                  <td className={td}>
                    <span className="uppercase">{o.paymentMethod}</span>
                    <span className="block text-xs text-stone capitalize">{o.paymentStatus}</span>
                  </td>
                  <td className={td}>
                    <StatusBadge status={o.status} />
                  </td>
                  <td className={`${td} text-right tabular-nums`}>{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
