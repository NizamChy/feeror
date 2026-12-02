import type { Metadata } from "next";
import Image from "next/image";
import { displayImage } from "@feeror/core/demo-photos";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ORDER_TRANSITIONS } from "@feeror/core";
import { asc, db, eq, schema } from "@feeror/db";
import { formatPrice } from "@feeror/ui/money";
import { requireRole } from "@/lib/auth";
import { CreditCard, MapPin, MessageSquareText, Phone, Printer, User } from "lucide-react";
import { btnSecondary, btnSm, card, CardHeader, formatDate, PageHeader, StatusBadge } from "@/components/ui";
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
    <div className="mx-auto max-w-6xl">
      <PageHeader
        back={{ href: "/orders", label: "Orders" }}
        title={order.number}
        description={`Placed ${formatDate(order.createdAt)}`}
        action={
          <>
            <StatusBadge status={order.status} />
            <Link href={`/orders/${order.id}/invoice`} target="_blank" className={`${btnSecondary} ${btnSm}`}>
              <Printer size={16} strokeWidth={1.75} aria-hidden />
              Print invoice
            </Link>
          </>
        }
      />

      <div className="grid animate-fade-up gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className={`${card} overflow-hidden`}>
            <CardHeader
              title="Items"
              description={`${order.items.reduce((n, i) => n + i.quantity, 0)} pieces`}
            />
            <ul className="divide-y divide-line">
              {order.items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 px-5 py-4 text-sm">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-canvas">
                    {i.imageUrl && <Image src={displayImage(i.imageUrl)} alt="" fill sizes="48px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{i.productTitle}</p>
                    <p className="mt-0.5 text-xs text-stone">
                      {i.variantLabel} · SKU {i.sku}
                    </p>
                  </div>
                  <p className="hidden text-stone tabular-nums sm:block">
                    {formatPrice(i.unitPrice)} × {i.quantity}
                  </p>
                  <p className="w-24 text-right font-medium tabular-nums">
                    {formatPrice(i.lineTotal)}
                    <span className="block text-xs font-normal text-stone sm:hidden">× {i.quantity}</span>
                  </p>
                </li>
              ))}
            </ul>
            <dl className="space-y-2 border-t border-line bg-canvas/40 px-5 py-4 text-sm">
              <Row label="Subtotal" value={formatPrice(order.subtotal)} />
              {order.discount > 0 && <Row label="Discount" value={`− ${formatPrice(order.discount)}`} />}
              <Row label="Delivery" value={order.shippingFee ? formatPrice(order.shippingFee) : "Free"} />
              <Row label="Total" value={formatPrice(order.total)} strong />
            </dl>
          </section>

          <section className={card}>
            <CardHeader title="Timeline" />
            <ol className="px-5 py-5 text-sm">
              {order.events.map((e, idx) => (
                <li key={e.id} className="relative flex gap-4 pb-5 last:pb-0">
                  {idx < order.events.length - 1 && (
                    <span className="absolute top-4 bottom-0 left-[4.5px] w-px bg-line" aria-hidden />
                  )}
                  <span
                    className={`relative mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${idx === order.events.length - 1 ? "bg-ink" : "bg-stone/50"}`}
                    aria-hidden
                  />
                  <span className="flex-1">
                    {e.message}
                    <span className="mt-0.5 block text-xs text-stone">{formatDate(e.createdAt)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-6">
          <section className={card}>
            <CardHeader title="Update status" />
            <div className="p-5">
              <StatusForm orderId={order.id} options={[...ORDER_TRANSITIONS[order.status]]} />
            </div>
          </section>
          <section className={`${card} divide-y divide-line text-sm`}>
            <Block icon={<User size={18} strokeWidth={1.75} aria-hidden />} title="Customer">
              <p className="font-medium">{a.fullName}</p>
              <a
                href={`tel:${a.phone}`}
                className="mt-0.5 inline-flex items-center gap-1.5 underline decoration-line underline-offset-4 hover:decoration-ink"
              >
                <Phone size={14} strokeWidth={1.75} aria-hidden />
                {a.phone}
              </a>
              {order.email && <p className="mt-0.5 break-all text-stone">{order.email}</p>}
              <p className="mt-2 inline-block rounded-full bg-canvas px-2.5 py-1 text-xs text-iron">
                {order.user ? "Registered customer" : "Guest checkout"}
              </p>
            </Block>
            <Block icon={<MapPin size={18} strokeWidth={1.75} aria-hidden />} title="Delivery address">
              <p className="text-iron">
                {a.line1}
                <br />
                {a.area}, {a.district}
                <br />
                {a.division} Division
              </p>
            </Block>
            {order.customerNote && (
              <Block icon={<MessageSquareText size={18} strokeWidth={1.75} aria-hidden />} title="Customer note">
                <p className="rounded-xl bg-canvas p-3 text-iron">{order.customerNote}</p>
              </Block>
            )}
            <Block icon={<CreditCard size={18} strokeWidth={1.75} aria-hidden />} title="Payment">
              <p>
                <span className="font-semibold uppercase">{order.paymentMethod}</span> ·{" "}
                <span className="capitalize">{order.paymentStatus}</span>
              </p>
            </Block>
          </section>
        </div>
      </div>
    </div>
  );
}

function Block({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 p-5">
      <span className="mt-0.5 text-stone">{icon}</span>
      <div className="min-w-0 flex-1">
        <h2 className="mb-1.5 text-[13px] font-medium text-stone">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "border-t border-line pt-2 text-base font-semibold" : "text-iron"}`}>
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
