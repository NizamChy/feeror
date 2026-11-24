import { index, integer, jsonb, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { id, timestamps } from "./_shared.ts";
import { users } from "./auth.ts";
import { productVariants } from "./catalog.ts";

/** Money columns are integer poisha (৳1 = 100). */

export const orderStatus = pgEnum("order_status", [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
  "returned",
]);
export const paymentMethod = pgEnum("payment_method", ["cod", "sslcommerz", "bkash"]);
export const paymentStatus = pgEnum("payment_status", [
  "unpaid",
  "pending",
  "paid",
  "failed",
  "refunded",
  "partially_refunded",
]);

export type ShippingAddress = {
  fullName: string;
  phone: string;
  division: string;
  district: string;
  area: string;
  line1: string;
  postcode?: string;
};

export const orders = pgTable(
  "orders",
  {
    id: id(),
    /** Human-friendly number, e.g. FR-100245 */
    number: text().notNull().unique(),
    userId: text().references(() => users.id, { onDelete: "set null" }),
    email: text(),
    phone: text().notNull(),
    status: orderStatus().notNull().default("pending"),
    paymentMethod: paymentMethod().notNull(),
    paymentStatus: paymentStatus().notNull().default("unpaid"),
    /** Snapshot of the delivery address at order time */
    shippingAddress: jsonb().$type<ShippingAddress>().notNull(),
    subtotal: integer().notNull(),
    discount: integer().notNull().default(0),
    shippingFee: integer().notNull().default(0),
    total: integer().notNull(),
    couponCode: text(),
    customerNote: text(),
    ...timestamps,
  },
  (t) => [index("orders_user_idx").on(t.userId), index("orders_status_idx").on(t.status)],
);

export const orderItems = pgTable("order_items", {
  id: id(),
  orderId: uuid()
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  variantId: uuid().references(() => productVariants.id, { onDelete: "set null" }),
  // Snapshots, so later product edits never change past orders
  productTitle: text().notNull(),
  variantLabel: text().notNull(),
  sku: text().notNull(),
  imageUrl: text(),
  unitPrice: integer().notNull(),
  quantity: integer().notNull(),
  lineTotal: integer().notNull(),
});

export const orderEvents = pgTable("order_events", {
  id: id(),
  orderId: uuid()
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  type: text().notNull(),
  message: text(),
  actorId: text().references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const payments = pgTable("payments", {
  id: id(),
  orderId: uuid()
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  method: paymentMethod().notNull(),
  status: paymentStatus().notNull().default("pending"),
  amount: integer().notNull(),
  providerTxnId: text().unique(),
  raw: jsonb(),
  ...timestamps,
});

export const shipments = pgTable("shipments", {
  id: id(),
  orderId: uuid()
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  courier: text().notNull(), // steadfast | pathao
  consignmentId: text(),
  trackingCode: text(),
  status: text().notNull().default("booked"),
  codAmount: integer().notNull().default(0),
  ...timestamps,
});

export const inventoryMovements = pgTable("inventory_movements", {
  id: id(),
  variantId: uuid()
    .notNull()
    .references(() => productVariants.id, { onDelete: "cascade" }),
  delta: integer().notNull(),
  reason: text().notNull(), // order | cancel | restock | adjustment | return
  orderId: uuid().references(() => orders.id, { onDelete: "set null" }),
  actorId: text().references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
