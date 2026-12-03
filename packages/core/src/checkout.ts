import { z } from "zod";
import { and, eq, gte, inArray, sql, db, schema, type Tx } from "@feeror/db";
import { isValidLocation } from "./bd-locations.ts";
import type { CartLine } from "./cart.ts";
import { normalizeBdPhone } from "./phone.ts";
import { computeTotals, variantLabel } from "./pricing.ts";

const { orders, orderItems, orderEvents, productVariants, inventoryMovements, payments } = schema;

export const checkoutSchema = z
  .object({
    fullName: z.string().trim().min(2, "Enter your full name").max(80),
    phone: z
      .string()
      .transform((v) => normalizeBdPhone(v) ?? "")
      .refine((v) => v !== "", "Enter a valid Bangladeshi mobile number (01XXXXXXXXX)"),
    email: z.union([z.email("Enter a valid email"), z.literal("")]).optional(),
    division: z.string().min(1, "Choose a division"),
    district: z.string().min(1, "Choose a district"),
    area: z.string().trim().min(2, "Enter your area / thana").max(80),
    line1: z.string().trim().min(5, "Enter house, road and block").max(200),
    note: z.string().trim().max(500).optional(),
    paymentMethod: z.literal("cod"),
  })
  .refine((d) => isValidLocation(d.division, d.district), {
    path: ["district"],
    message: "District does not belong to the selected division",
  });

export type CheckoutInput = z.input<typeof checkoutSchema>;

export class CheckoutError extends Error {
  constructor(
    message: string,
    readonly code: "EMPTY_CART" | "OUT_OF_STOCK" | "UNAVAILABLE",
  ) {
    super(message);
  }
}

/** e.g. FR-261125-4821, using the date in Dhaka. */
function orderNumber(): string {
  const ymd = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    year: "2-digit",
    month: "2-digit",
    day: "2-digit",
  })
    .formatToParts(new Date())
    .reduce<Record<string, string>>((acc, p) => ({ ...acc, [p.type]: p.value }), {});
  const date = `${ymd.year}${ymd.month}${ymd.day}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `FR-${date}-${rand}`;
}

/**
 * Places an order atomically: re-reads prices from the DB, reserves stock with a
 * conditional UPDATE (never oversells), and writes order, items, payment, and events.
 */
export async function placeOrder(params: {
  lines: CartLine[];
  input: z.output<typeof checkoutSchema>;
  userId?: string | null;
}): Promise<{ id: string; number: string }> {
  const { lines, input, userId } = params;
  if (lines.length === 0) throw new CheckoutError("Your bag is empty", "EMPTY_CART");

  return db.transaction(async (tx: Tx) => {
    const variants = await tx.query.productVariants.findMany({
      where: inArray(
        productVariants.id,
        lines.map((l) => l.v),
      ),
      with: {
        product: {
          columns: { title: true, status: true },
          with: { images: { orderBy: (i, { asc }) => [asc(i.position)] } },
        },
      },
    });

    // Lock rows in a fixed order (by variant id) so two concurrent checkouts can't deadlock.
    const sorted = [...lines].sort((a, b) => a.v.localeCompare(b.v));
    const priced = sorted.map((line) => {
      const v = variants.find((x) => x.id === line.v);
      if (!v || !v.isActive || v.product.status !== "active") {
        throw new CheckoutError("An item in your bag is no longer available", "UNAVAILABLE");
      }
      return { line, v };
    });

    // Reserve stock. The WHERE stock >= qty guard makes this safe under concurrency.
    for (const { line, v } of priced) {
      const updated = await tx
        .update(productVariants)
        .set({ stock: sql`${productVariants.stock} - ${line.q}` })
        .where(and(eq(productVariants.id, v.id), gte(productVariants.stock, line.q)))
        .returning({ id: productVariants.id });
      if (updated.length === 0) {
        const [now] = await tx
          .select({ stock: productVariants.stock })
          .from(productVariants)
          .where(eq(productVariants.id, v.id));
        const left = now?.stock ?? 0;
        throw new CheckoutError(
          left > 0
            ? `Only ${left} left of ${v.product.title} (${variantLabel(v.options)}). Please update your bag.`
            : `${v.product.title} (${variantLabel(v.options)}) just sold out. Please remove it from your bag.`,
          "OUT_OF_STOCK",
        );
      }
    }

    const totals = computeTotals(
      priced.map(({ line, v }) => ({ unitPrice: v.price, quantity: line.q })),
      input.district,
    );

    let order: { id: string; number: string } | undefined;
    for (let attempt = 0; attempt < 5 && !order; attempt++) {
      const number = orderNumber();
      const [row] = await tx
        .insert(orders)
        .values({
          number,
          userId: userId ?? null,
          email: input.email || null,
          phone: input.phone,
          paymentMethod: input.paymentMethod,
          paymentStatus: "unpaid",
          shippingAddress: {
            fullName: input.fullName,
            phone: input.phone,
            division: input.division,
            district: input.district,
            area: input.area,
            line1: input.line1,
          },
          customerNote: input.note || null,
          ...totals,
        })
        .onConflictDoNothing({ target: orders.number })
        .returning({ id: orders.id, number: orders.number });
      order = row;
    }
    if (!order) throw new Error("Could not allocate an order number");

    await tx.insert(orderItems).values(
      priced.map(({ line, v }) => ({
        orderId: order.id,
        variantId: v.id,
        productTitle: v.product.title,
        variantLabel: variantLabel(v.options),
        sku: v.sku,
        imageUrl:
          v.product.images.find((i) => i.colour && i.colour === v.options.Colour)?.url ??
          v.product.images[0]?.url ??
          null,
        unitPrice: v.price,
        quantity: line.q,
        lineTotal: v.price * line.q,
      })),
    );
    await tx.insert(inventoryMovements).values(
      priced.map(({ line, v }) => ({
        variantId: v.id,
        delta: -line.q,
        reason: "order",
        orderId: order.id,
      })),
    );
    await tx.insert(payments).values({
      orderId: order.id,
      method: input.paymentMethod,
      status: "pending",
      amount: totals.total,
    });
    await tx.insert(orderEvents).values({
      orderId: order.id,
      type: "placed",
      message: "Order placed (Cash on Delivery)",
    });

    return order;
  });
}

export async function getOrderByNumber(number: string) {
  return db.query.orders.findFirst({
    where: eq(orders.number, number),
    with: { items: true },
  });
}
