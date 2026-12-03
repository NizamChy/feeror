import { and, eq, sql, db, schema, type Tx } from "@feeror/db";
import { canTransition, restocksOn, type OrderStatus } from "./order-status.ts";

const { orders, orderItems, orderEvents, productVariants, inventoryMovements, payments } = schema;

export class AdminError extends Error {}

/**
 * Moves an order to a new status inside a transaction. Cancelling or returning restocks
 * every item; delivering a COD order marks it paid.
 */
export async function changeOrderStatus(params: {
  orderId: string;
  to: OrderStatus;
  actorId: string;
  note?: string;
}) {
  const { orderId, to, actorId, note } = params;
  await db.transaction(async (tx: Tx) => {
    const [order] = await tx.select().from(orders).where(eq(orders.id, orderId)).for("update");
    if (!order) throw new AdminError("Order not found");
    if (!canTransition(order.status, to)) {
      throw new AdminError(`Cannot move an order from ${order.status} to ${to}`);
    }

    // Keep the order's and the payment record's status in step with the order:
    // COD is paid on delivery, a cancelled unpaid order's payment never happens,
    // and a returned paid order is refunded.
    const paymentStatus =
      to === "delivered" && order.paymentMethod === "cod"
        ? "paid"
        : to === "returned" && order.paymentStatus === "paid"
          ? "refunded"
          : order.paymentStatus;
    const paymentRecordStatus =
      to === "cancelled" && order.paymentStatus !== "paid" ? "failed" : paymentStatus;

    await tx.update(orders).set({ status: to, paymentStatus }).where(eq(orders.id, orderId));
    if (paymentStatus !== order.paymentStatus || paymentRecordStatus !== paymentStatus) {
      await tx
        .update(payments)
        .set({ status: paymentRecordStatus })
        .where(eq(payments.orderId, orderId));
    }

    if (restocksOn(to)) {
      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, orderId));
      for (const item of items) {
        if (!item.variantId) continue;
        await tx
          .update(productVariants)
          .set({ stock: sql`${productVariants.stock} + ${item.quantity}` })
          .where(eq(productVariants.id, item.variantId));
        await tx.insert(inventoryMovements).values({
          variantId: item.variantId,
          delta: item.quantity,
          reason: to === "cancelled" ? "cancel" : "return",
          orderId,
          actorId,
        });
      }
    }

    await tx.insert(orderEvents).values({
      orderId,
      type: to,
      message: note?.trim() || `Status changed to ${to}`,
      actorId,
    });
  });
}

/** Manual stock adjustment with an audit trail. Stock never goes below zero. */
export async function adjustStock(params: {
  variantId: string;
  delta: number;
  reason: "restock" | "adjustment";
  actorId: string;
}) {
  const { variantId, delta, reason, actorId } = params;
  if (!Number.isInteger(delta) || delta === 0) throw new AdminError("Enter a whole number");
  await db.transaction(async (tx: Tx) => {
    const updated = await tx
      .update(productVariants)
      .set({ stock: sql`${productVariants.stock} + ${delta}` })
      .where(and(eq(productVariants.id, variantId), sql`${productVariants.stock} + ${delta} >= 0`))
      .returning({ id: productVariants.id });
    if (updated.length === 0) throw new AdminError("Stock cannot go below zero");
    await tx.insert(inventoryMovements).values({ variantId, delta, reason, actorId });
  });
}

export async function dashboardStats() {
  const since = sql`date_trunc('day', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka'`;
  const [today] = await db
    .select({
      sales:
        sql<number>`coalesce(sum(${orders.total}) filter (where ${orders.status} not in ('cancelled','returned')), 0)`.mapWith(
          Number,
        ),
      count: sql<number>`count(*)`.mapWith(Number),
    })
    .from(orders)
    .where(sql`${orders.createdAt} >= ${since}`);
  const [pending] = await db
    .select({ n: sql<number>`count(*)`.mapWith(Number) })
    .from(orders)
    .where(eq(orders.status, "pending"));
  const [low] = await db
    .select({ n: sql<number>`count(*)`.mapWith(Number) })
    .from(productVariants)
    .where(
      and(
        eq(productVariants.isActive, true),
        sql`${productVariants.stock} <= ${productVariants.lowStockThreshold}`,
      ),
    );
  return {
    todaySales: today?.sales ?? 0,
    todayOrders: today?.count ?? 0,
    pendingOrders: pending?.n ?? 0,
    lowStock: low?.n ?? 0,
  };
}

export async function topProducts(days = 30, limit = 5) {
  return db
    .select({
      title: orderItems.productTitle,
      units: sql<number>`sum(${orderItems.quantity})`.mapWith(Number),
      revenue: sql<number>`sum(${orderItems.lineTotal})`.mapWith(Number),
    })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(
      and(
        sql`${orders.createdAt} >= now() - make_interval(days => ${days})`,
        sql`${orders.status} not in ('cancelled','returned')`,
      ),
    )
    .groupBy(orderItems.productTitle)
    .orderBy(sql`sum(${orderItems.lineTotal}) desc`)
    .limit(limit);
}
