import Link from "next/link";
import { dashboardStats, topProducts } from "@ferror/core/admin";
import { db, desc, schema } from "@ferror/db";
import { formatPrice } from "@ferror/ui/money";
import { requireRole } from "@/lib/auth";
import { card, formatDate, PageHeader, StatusBadge, td, th } from "@/components/ui";

export default async function Dashboard({ searchParams }: PageProps<"/">) {
  const user = await requireRole("staff");
  const { denied } = await searchParams;
  const [stats, top, recent] = await Promise.all([
    dashboardStats(),
    topProducts(30, 5),
    db.query.orders.findMany({ orderBy: desc(schema.orders.createdAt), limit: 8 }),
  ]);

  const tiles = [
    { label: "Today's sales", value: formatPrice(stats.todaySales), href: "/orders" },
    { label: "Orders today", value: String(stats.todayOrders), href: "/orders" },
    { label: "Pending orders", value: String(stats.pendingOrders), href: "/orders?status=pending" },
    { label: "Low-stock variants", value: String(stats.lowStock), href: "/inventory?low=1" },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title={`Welcome, ${user.name.split(" ")[0]}`} description="Here is the store today (Dhaka time)." />
      {denied && (
        <p className="mb-4 rounded bg-oxide/10 p-3 text-sm text-oxide">
          Your role does not have access to that page.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className={`${card} p-5 hover:border-ink`}>
            <p className="text-xs tracking-wide text-stone uppercase">{t.label}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{t.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2`}>
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="font-medium">Recent orders</h2>
            <Link href="/orders" className="text-xs underline underline-offset-4">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="p-10 text-center text-sm text-stone">No orders yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="border-b border-line">
                <tr>
                  <th className={th}>Order</th>
                  <th className={th}>Customer</th>
                  <th className={th}>Status</th>
                  <th className={`${th} text-right`}>Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recent.map((o) => (
                  <tr key={o.id} className="hover:bg-paper">
                    <td className={td}>
                      <Link href={`/orders/${o.id}`} className="font-medium hover:underline">
                        {o.number}
                      </Link>
                      <span className="block text-xs text-stone">{formatDate(o.createdAt)}</span>
                    </td>
                    <td className={td}>
                      {o.shippingAddress.fullName}
                      <span className="block text-xs text-stone">{o.shippingAddress.district}</span>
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
        </section>
        <section className={card}>
          <h2 className="border-b border-line px-4 py-3 font-medium">Top products · 30 days</h2>
          {top.length === 0 ? (
            <p className="p-10 text-center text-sm text-stone">No sales yet.</p>
          ) : (
            <ol className="divide-y divide-line text-sm">
              {top.map((p, i) => (
                <li key={p.title} className="flex items-center justify-between gap-2 px-4 py-3">
                  <span>
                    <span className="mr-2 text-stone">{i + 1}.</span>
                    {p.title}
                  </span>
                  <span className="text-right tabular-nums">
                    {formatPrice(p.revenue)}
                    <span className="block text-xs text-stone">{p.units} sold</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
