/**
 * Normalises a Bangladeshi mobile number to 01XXXXXXXXX.
 * Accepts +8801…, 8801…, 01…, with spaces or dashes. Returns null when invalid.
 */
export function normalizeBdPhone(input: string): string | null {
  const digits = input.replace(/[^\d]/g, "");
  const local = digits.startsWith("880") ? digits.slice(2) : digits;
  return /^01[3-9]\d{8}$/.test(local) ? local : null;
}
