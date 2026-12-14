import { notFound } from "next/navigation";
import { storeContact } from "@feeror/core/contact";
import { db, eq, schema } from "@feeror/db";
import { Logo } from "@feeror/ui/logo";
import { formatPrice } from "@feeror/ui/money";
import { requireRole } from "@/lib/auth";
import { formatDate } from "@/components/ui";
import { PrintButton } from "./print-button";

export default async function InvoicePage({ params }: PageProps<"/orders/[id]/invoice">) {
  await requireRole("staff");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const order = await db.query.orders.findFirst({
    where: eq(schema.orders.id, id),
    with: { items: true },
  });
  if (!order) notFound();
  const a = order.shippingAddress;

  return (
    <div className="fixed inset-0 z-50 overflow-auto bg-canvas print:static print:overflow-visible print:bg-white">
      <div className="mx-auto max-w-2xl bg-surface p-5 text-sm text-ink sm:my-10 sm:rounded-2xl sm:border sm:border-line sm:p-12 print:m-0 print:max-w-none print:rounded-none print:border-0 print:p-0">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-ink pb-8">
          <div>
            <Logo className="h-11 w-auto print:grayscale" />
            <p className="mt-3 text-xs leading-relaxed text-stone">
              Dhaka, Bangladesh
              <br />
              {storeContact.phoneDisplay} · {storeContact.email}
            </p>
          </div>
          <div className="text-right">
            <p className="font-display text-3xl leading-none sm:text-4xl">Invoice</p>
            <p className="mt-3 font-medium">{order.number}</p>
            <p className="text-stone">{formatDate(order.createdAt)}</p>
          </div>
        </div>

        <div className="grid gap-6 py-8 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-medium text-stone">Deliver to</p>
            <p className="font-semibold">{a.fullName}</p>
            <p>{a.phone}</p>
            <p className="mt-1 leading-relaxed">
              {a.line1}, {a.area}
              <br />
              {a.district}, {a.division}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="mb-2 text-xs font-medium text-stone">Payment</p>
            <p className="font-semibold uppercase">{order.paymentMethod}</p>
            {order.paymentMethod === "cod" && (
              <p className="mt-3 inline-block rounded-xl border border-ink px-4 py-2 text-base font-semibold">
                Collect {formatPrice(order.total)}
              </p>
            )}
          </div>
        </div>

        <div className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <table className="w-full min-w-[440px]">
            <thead>
              <tr className="border-y border-ink text-left text-xs">
                <th className="py-2.5 font-medium">Item</th>
                <th className="py-2.5 font-medium">SKU</th>
                <th className="py-2.5 text-right font-medium">Qty</th>
                <th className="py-2.5 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {order.items.map((i) => (
                <tr key={i.id}>
                  <td className="py-3 pr-3">
                    {i.productTitle}
                    <span className="block text-xs text-stone">{i.variantLabel}</span>
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs">{i.sku}</td>
                  <td className="py-3 text-right tabular-nums">{i.quantity}</td>
                  <td className="py-3 text-right tabular-nums">{formatPrice(i.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl className="mt-2 ml-auto w-full max-w-64 space-y-1.5 border-t border-ink pt-4">
          <div className="flex justify-between">
            <dt className="text-stone">Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between">
              <dt className="text-stone">Discount</dt>
              <dd className="tabular-nums">−{formatPrice(order.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-stone">Delivery</dt>
            <dd className="tabular-nums">
              {order.shippingFee ? formatPrice(order.shippingFee) : "Free"}
            </dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatPrice(order.total)}</dd>
          </div>
        </dl>

        <p className="mt-14 text-center font-display text-lg italic">
          Thank you for shopping with Feeror.
        </p>
        <PrintButton />
      </div>
    </div>
  );
}
