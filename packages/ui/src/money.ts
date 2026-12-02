/** All money in Feeror is integer poisha (৳1 = 100). */
export type Poisha = number;

const bdt = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  currencyDisplay: "narrowSymbol",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** 129900 → "৳1,299" */
export function formatPrice(poisha: Poisha): string {
  if (!Number.isInteger(poisha)) throw new Error(`Money must be integer poisha, got ${poisha}`);
  return bdt.format(poisha / 100);
}

/** 1299 (taka) → 129900 (poisha) */
export function takaToPoisha(taka: number): Poisha {
  return Math.round(taka * 100);
}
