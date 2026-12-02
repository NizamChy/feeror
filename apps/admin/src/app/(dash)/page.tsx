import Link from "next/link";
import { ArrowRight, Banknote, Clock, Inbox, ShoppingBag, TriangleAlert, TrendingUp } from "lucide-react";
import { dashboardStats, topProducts } from "@feeror/core/admin";
import { db, desc, schema } from "@feeror/db";
import { formatPrice } from "@feeror/ui/money";
import { requireRole } from "@/lib/auth";
import {
  card,
  CardHeader,
  EmptyState,
  formatDate,
  PageHeader,
  StatTile,
  StatusBadge,
  td,
  th,
  tr,
} from "@/components/ui";

export default async function Dashboard({ searchParams }: PageProps<"/">) {
  const user = await requireRole("staff");
  const { denied } = await searchParams;
  const [stats, top, recent] = await Promise.all([
    dashboardStats(),
    topProducts(30, 5),
    db.query.orders.findMany({ orderBy: desc(schema.orders.createdAt), limit: 8 }),
  ]);

  const tiles = [
    { label: "Today's sales", value: formatPrice(stats.todaySales), href: "/orders", icon: Banknote },
    { label: "Orders today", value: String(stats.todayOrders), href: "/orders", icon: ShoppingBag },
    {
      label: "Pending orders",
      value: String(stats.pendingOrders),
      href: "/orders?status=pending",
      icon: Clock,
      hint: stats.pendingOrders > 0 ? "Waiting for a confirmation call" : "All caught up",
    },
    {
      label: "Low-stock variants",
      value: String(stats.lowStock),
      href: "/inventory?low=1",
      icon: TriangleAlert,
      hint: stats.lowStock > 0 ? "Review and restock" : "Stock levels look fine",
    },
  ];

  const viewAll = (href: string) => (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-sm text-stone transition-colors hover:text-ink"
    >
      View all <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
    </Link>
  );

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title={`Welcome, ${user.name.split(" ")[0]}`}
        description="Here is the store today (Dhaka time)."
      />
      {denied && (
        <p className="mb-6 flex items-center gap-2 rounded-2xl border border-oxide/30 bg-oxide/5 px-4 py-3 text-sm text-oxide-dark">
          <TriangleAlert size={18} strokeWidth={1.75} aria-hidden />
          Your role does not have access to that page.
        </p>
      )}

      <div className="grid animate-fade-up gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <StatTile key={t.label} {...t} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className={`${card} overflow-hidden lg:col-span-2`}>
          <CardHeader title="Recent orders" action={viewAll("/orders")} />
          {recent.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No orders yet"
              description="New storefront orders will show up here as they come in."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className={th}>Order</th>
                    <th className={th}>Customer</th>
                    <th className={th}>Status</th>
                    <th className={`${th} text-right`}>Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {recent.map((o) => (
                    <tr key={o.id} className={tr}>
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
                      <td className={`${td} text-right font-medium tabular-nums`}>{formatPrice(o.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={`${card} overflow-hidden`}>
          <CardHeader title="Top products" description="Last 30 days, by revenue" />
          {top.length === 0 ? (
            <EmptyState icon={TrendingUp} title="No sales yet" description="Best sellers appear after the first orders." />
          ) : (
            <ol className="divide-y divide-line text-sm">
              {top.map((p, i) => (
                <li key={p.title} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-canvas text-xs font-semibold text-iron tabular-nums">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{p.title}</span>
                  <span className="text-right tabular-nums">
                    <span className="font-medium">{formatPrice(p.revenue)}</span>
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
