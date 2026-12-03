import { z } from "zod";

/** Cart lives in a cookie as a compact list; prices are always re-read from the DB. */
export const CART_COOKIE = "feeror_cart";
export const MAX_QTY_PER_LINE = 10;
export const MAX_LINES = 30;

export const cartLineSchema = z.object({
  v: z.uuid(), // variant id
  q: z.number().int().min(1).max(MAX_QTY_PER_LINE),
});
export type CartLine = z.infer<typeof cartLineSchema>;

/** Parses the cart cookie. Bad lines are skipped one by one, so one bad line never empties the bag. */
export function parseCart(raw: string | undefined | null): CartLine[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];
  const lines = data.flatMap((item) => {
    const line = cartLineSchema.safeParse(item);
    return line.success ? [line.data] : [];
  });
  return mergeLines(lines).slice(0, MAX_LINES);
}

export function serializeCart(lines: CartLine[]): string {
  return JSON.stringify(lines);
}

function mergeLines(lines: CartLine[]): CartLine[] {
  const map = new Map<string, number>();
  for (const l of lines) map.set(l.v, Math.min(MAX_QTY_PER_LINE, (map.get(l.v) ?? 0) + l.q));
  return [...map].map(([v, q]) => ({ v, q }));
}

export class CartError extends Error {
  constructor(
    message: string,
    readonly code: "BAG_FULL" | "LINE_LIMIT" | "INVALID",
  ) {
    super(message);
  }
}

/** Adds a variant to the bag. Throws CartError instead of silently dropping or capping the item. */
export function addToCart(lines: CartLine[], variantId: string, qty: number): CartLine[] {
  const q = Number.isFinite(qty) ? Math.max(1, Math.trunc(qty)) : 1;
  if (!z.uuid().safeParse(variantId).success) throw new CartError("Invalid item", "INVALID");
  const existing = lines.find((l) => l.v === variantId);
  if (!existing && lines.length >= MAX_LINES) {
    throw new CartError(`Your bag is full (${MAX_LINES} items max)`, "BAG_FULL");
  }
  if ((existing?.q ?? 0) + q > MAX_QTY_PER_LINE) {
    throw new CartError(`You can add up to ${MAX_QTY_PER_LINE} of each item`, "LINE_LIMIT");
  }
  return mergeLines([...lines, { v: variantId, q }]);
}

export function setLineQty(lines: CartLine[], variantId: string, qty: number): CartLine[] {
  if (!Number.isFinite(qty)) return lines;
  const q = Math.trunc(qty);
  if (q <= 0) return lines.filter((l) => l.v !== variantId);
  return lines.map((l) => (l.v === variantId ? { ...l, q: Math.min(MAX_QTY_PER_LINE, q) } : l));
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((n, l) => n + l.q, 0);
}
