import "server-only";

/**
 * Owner setup is open in local development. In production it needs SETUP_TOKEN, so nobody
 * can claim a freshly deployed admin before the owner does.
 */
export function setupAllowed(token?: string | null): boolean {
  if (process.env.NODE_ENV !== "production") return true;
  const expected = process.env.SETUP_TOKEN;
  return !!expected && token === expected;
}
