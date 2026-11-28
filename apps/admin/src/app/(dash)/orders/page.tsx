import type { Metadata } from "next";
import Link from "next/link";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@ferror/core";
import { and, db, desc, eq, ilike, or, schema, sql } from "@ferror/db";
import { formatPrice } from "@ferror/ui/money";
import { requireRole } from "@/lib/auth";
import { Inbox } from "lucide-react";
import { EmptyState, formatDate, PageHeader, SearchForm, StatusBadge, tableWrap, td, th, tr } from "@/components/ui";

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

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Orders" description="Confirm COD orders by phone before packing." />
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <nav aria-label="Filter by status" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:pb-0">
          <Link href="/orders" className="chip shrink-0" data-active={status === undefined} aria-current={status === undefined ? "page" : undefined}>
            All <span className="tabular-nums opacity-60">{count()}</span>
          </Link>
          {STATUSES.map((s) => (
            <Link
              key={s}
              href={`/orders?status=${s}`}
              className="chip shrink-0"
              data-active={status === s}
              aria-current={status === s ? "page" : undefined}
            >
              {ORDER_STATUS_LABEL[s]} <span className="tabular-nums opacity-60">{count(s)}</span>
            </Link>
          ))}
        </nav>
        <SearchForm
          label="Search orders"
          placeholder="Number, phone or name"
          defaultValue={q}
          keep={{ status }}
          className="lg:ml-auto"
        />
      </div>

      <div className={tableWrap}>
        {orders.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="No orders found"
            description={q || status ? "Try a different search or status filter." : "New orders will appear here."}
            action={
              q || status ? (
                <Link href="/orders" className="btn btn-light !px-4 !py-2 !text-[13px]">
                  Clear filters
                </Link>
              ) : undefined
            }
          />
        ) : (
          <table className="w-full text-sm">
            <thead>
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
                <tr key={o.id} className={tr}>
                  <td className={td}>
                    <Link href={`/orders/${o.id}`} className="font-medium whitespace-nowrap hover:underline">
                      {o.number}
                    </Link>
                  </td>
                  <td className={`${td} whitespace-nowrap text-stone`}>{formatDate(o.createdAt)}</td>
                  <td className={td}>
                    {o.shippingAddress.fullName}
                    <span className="block text-xs whitespace-nowrap text-stone">
                      {o.phone} · {o.shippingAddress.district}
                    </span>
                  </td>
                  <td className={`${td} tabular-nums`}>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                  <td className={td}>
                    <span className="text-xs font-semibold uppercase">{o.paymentMethod}</span>
                    <span className="block text-xs text-stone capitalize">{o.paymentStatus}</span>
                  </td>
                  <td className={td}>
                    <StatusBadge status={o.status} />
                  </td>
                  <td className={`${td} text-right font-medium whitespace-nowrap tabular-nums`}>{formatPrice(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
