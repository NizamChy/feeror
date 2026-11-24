import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ORDER_TRANSITIONS } from "@ferror/core";
import { asc, db, eq, schema } from "@ferror/db";
import { formatPrice } from "@ferror/ui/money";
import { requireRole } from "@/lib/auth";
import { btnSecondary, card, formatDate, PageHeader, StatusBadge } from "@/components/ui";
import { StatusForm } from "./status-form";

export const metadata: Metadata = { title: "Order" };

export default async function OrderPage({ params }: PageProps<"/orders/[id]">) {
  await requireRole("staff");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  const order = await db.query.orders.findFirst({
    where: eq(schema.orders.id, id),
    with: {
      items: true,
      events: { orderBy: asc(schema.orderEvents.createdAt) },
      user: { columns: { name: true, email: true } },
    },
  });
  if (!order) notFound();
  const a = order.shippingAddress;

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        back={{ href: "/orders", label: "Orders" }}
        title={order.number}
        description={`Placed ${formatDate(order.createdAt)}`}
        action={
          <div className="flex items-center gap-3">
            <StatusBadge status={order.status} />
            <Link href={`/orders/${order.id}/invoice`} target="_blank" className={btnSecondary}>
              Print invoice
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className={card}>
            <h2 className="border-b border-line px-4 py-3 font-medium">Items</h2>
            <ul className="divide-y divide-line">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 px-4 py-3 text-sm">
                  <div className="relative h-16 w-12 shrink-0 bg-paper">
                    {i.imageUrl && <Image src={i.imageUrl} alt="" fill sizes="48px" className="object-cover" />}
                  </div>
                  <div className="flex-1">
                    <p>{i.productTitle}</p>
                    <p className="text-xs text-stone">
                      {i.variantLabel} · SKU {i.sku}
                    </p>
                  </div>
                  <p className="tabular-nums text-stone">
                    {formatPrice(i.unitPrice)} × {i.quantity}
                  </p>
                  <p className="w-24 text-right tabular-nums">{formatPrice(i.lineTotal)}</p>
                </li>
              ))}
            </ul>
            <dl className="space-y-1 border-t border-line px-4 py-3 text-sm">
              <Row label="Subtotal" value={formatPrice(order.subtotal)} />
              {order.discount > 0 && <Row label="Discount" value={`− ${formatPrice(order.discount)}`} />}
              <Row label="Delivery" value={order.shippingFee ? formatPrice(order.shippingFee) : "Free"} />
              <Row label="Total" value={formatPrice(order.total)} strong />
            </dl>
          </section>

          <section className={card}>
            <h2 className="border-b border-line px-4 py-3 font-medium">Timeline</h2>
            <ol className="space-y-3 px-4 py-4 text-sm">
              {order.events.map((e) => (
                <li key={e.id} className="flex gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-oxide" />
                  <span className="flex-1">
                    {e.message}
                    <span className="block text-xs text-stone">{formatDate(e.createdAt)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-4">
          <section className={`${card} p-4`}>
            <h2 className="mb-3 font-medium">Update status</h2>
            <StatusForm orderId={order.id} options={[...ORDER_TRANSITIONS[order.status]]} />
          </section>
          <section className={`${card} p-4 text-sm`}>
            <h2 className="mb-2 font-medium">Customer</h2>
            <p>{a.fullName}</p>
            <a href={`tel:${a.phone}`} className="text-oxide underline underline-offset-2">
              {a.phone}
            </a>
            {order.email && <p className="text-stone">{order.email}</p>}
            <p className="mt-1 text-xs text-stone">{order.user ? "Registered customer" : "Guest checkout"}</p>
            <h2 className="mt-4 mb-2 font-medium">Delivery address</h2>
            <p className="text-iron">
              {a.line1}
              <br />
              {a.area}, {a.district}
              <br />
              {a.division} Division
            </p>
            {order.customerNote && (
              <>
                <h2 className="mt-4 mb-2 font-medium">Customer note</h2>
                <p className="bg-paper p-2 text-iron">{order.customerNote}</p>
              </>
            )}
            <h2 className="mt-4 mb-2 font-medium">Payment</h2>
            <p>
              <span className="uppercase">{order.paymentMethod}</span> ·{" "}
              <span className="capitalize">{order.paymentStatus}</span>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "pt-1 font-semibold" : ""}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
