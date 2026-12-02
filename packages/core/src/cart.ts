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

export function parseCart(raw: string | undefined | null): CartLine[] {
  if (!raw) return [];
  try {
    const parsed = z.array(cartLineSchema).max(MAX_LINES).safeParse(JSON.parse(raw));
    return parsed.success ? mergeLines(parsed.data) : [];
  } catch {
    return [];
  }
}

export function serializeCart(lines: CartLine[]): string {
  return JSON.stringify(lines);
}

function mergeLines(lines: CartLine[]): CartLine[] {
  const map = new Map<string, number>();
  for (const l of lines) map.set(l.v, Math.min(MAX_QTY_PER_LINE, (map.get(l.v) ?? 0) + l.q));
  return [...map].map(([v, q]) => ({ v, q }));
}

export function addToCart(lines: CartLine[], variantId: string, qty: number): CartLine[] {
  return mergeLines([...lines, { v: variantId, q: Math.max(1, Math.trunc(qty)) }]).slice(
    0,
    MAX_LINES,
  );
}

export function setLineQty(lines: CartLine[], variantId: string, qty: number): CartLine[] {
  const q = Math.trunc(qty);
  if (q <= 0) return lines.filter((l) => l.v !== variantId);
  return lines.map((l) => (l.v === variantId ? { ...l, q: Math.min(MAX_QTY_PER_LINE, q) } : l));
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((n, l) => n + l.q, 0);
}
