import { notFound } from "next/navigation";
import { db, eq, schema } from "@ferror/db";
import { Logo } from "@ferror/ui/logo";
import { formatPrice } from "@ferror/ui/money";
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
    <div className="fixed inset-0 z-50 overflow-auto bg-white">
      <div className="mx-auto max-w-2xl p-10 text-sm print:p-0">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <Logo className="h-6 w-auto" />
            <p className="mt-2 text-xs text-stone">Dhaka, Bangladesh</p>
          </div>
          <div className="text-right">
            <p className="font-display text-2xl">Invoice</p>
            <p className="font-medium">{order.number}</p>
            <p className="text-stone">{formatDate(order.createdAt)}</p>
          </div>
        </div>
        <div className="mb-8 grid grid-cols-2 gap-6">
          <div>
            <p className="mb-1 text-xs tracking-widest text-stone uppercase">Deliver to</p>
            <p className="font-medium">{a.fullName}</p>
            <p>{a.phone}</p>
            <p>
              {a.line1}, {a.area}
              <br />
              {a.district}, {a.division}
            </p>
          </div>
          <div className="text-right">
            <p className="mb-1 text-xs tracking-widest text-stone uppercase">Payment</p>
            <p className="font-medium uppercase">{order.paymentMethod}</p>
            {order.paymentMethod === "cod" && (
              <p className="mt-2 text-lg font-semibold">Collect {formatPrice(order.total)}</p>
            )}
          </div>
        </div>
        <table className="w-full border-y border-ink">
          <thead>
            <tr className="text-left text-xs uppercase">
              <th className="py-2">Item</th>
              <th className="py-2">SKU</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line border-t border-line">
            {order.items.map((i) => (
              <tr key={i.id}>
                <td className="py-2">
                  {i.productTitle}
                  <span className="block text-xs text-stone">{i.variantLabel}</span>
                </td>
                <td className="py-2 text-xs">{i.sku}</td>
                <td className="py-2 text-right">{i.quantity}</td>
                <td className="py-2 text-right tabular-nums">{formatPrice(i.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="mt-4 ml-auto w-60 space-y-1">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd className="tabular-nums">{order.shippingFee ? formatPrice(order.shippingFee) : "Free"}</dd>
          </div>
          <div className="flex justify-between border-t border-ink pt-1 font-semibold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatPrice(order.total)}</dd>
          </div>
        </dl>
        <p className="mt-12 text-center text-xs text-stone">Thank you for shopping with Ferror.</p>
        <PrintButton />
      </div>
    </div>
  );
}
