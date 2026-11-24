/** All amounts are integer poisha (৳1 = 100). */

export const SHIPPING = {
  insideDhaka: 7000, // ৳70
  outsideDhaka: 13000, // ৳130
  freeInsideDhakaFrom: 250000, // ৳2,500
} as const;

export type PricedLine = { unitPrice: number; quantity: number };

export type Totals = {
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
};

export function isInsideDhaka(district: string | undefined | null): boolean {
  return district === "Dhaka";
}

export function shippingFee(subtotal: number, district: string | undefined | null): number {
  if (subtotal <= 0) return 0;
  if (isInsideDhaka(district)) {
    return subtotal >= SHIPPING.freeInsideDhakaFrom ? 0 : SHIPPING.insideDhaka;
  }
  return SHIPPING.outsideDhaka;
}

export function computeTotals(
  lines: PricedLine[],
  district: string | undefined | null,
  discount = 0,
): Totals {
  for (const l of lines) {
    if (!Number.isInteger(l.unitPrice) || l.unitPrice < 0) throw new Error("Invalid unit price");
    if (!Number.isInteger(l.quantity) || l.quantity < 1) throw new Error("Invalid quantity");
  }
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const safeDiscount = Math.min(Math.max(0, Math.trunc(discount)), subtotal);
  const fee = shippingFee(subtotal - safeDiscount, district);
  return {
    subtotal,
    discount: safeDiscount,
    shippingFee: fee,
    total: subtotal - safeDiscount + fee,
  };
}

/** { Size: "M", Colour: "Black" } → "M / Black" */
export function variantLabel(options: Record<string, string>): string {
  return Object.values(options).join(" / ");
}

/** Every combination of option values, e.g. sizes × colours. */
export function variantMatrix(
  options: { name: string; values: string[] }[],
): Record<string, string>[] {
  const axes = options.filter((o) => o.values.length > 0);
  if (axes.length === 0) return [{}];
  return axes.reduce<Record<string, string>[]>(
    (combos, axis) =>
      combos.flatMap((combo) => axis.values.map((v) => ({ ...combo, [axis.name]: v }))),
    [{}],
  );
}
