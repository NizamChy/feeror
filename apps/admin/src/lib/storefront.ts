import "server-only";

/** Ask the storefront to refresh cached catalogue pages after an admin change. */
export async function refreshStorefront(tags: string[] = ["catalog"]) {
  const base = process.env.STOREFRONT_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!base || !secret) return;
  try {
    await fetch(`${base}/api/revalidate`, {
      method: "POST",
      headers: { authorization: `Bearer ${secret}`, "content-type": "application/json" },
      body: JSON.stringify({ tags }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (e) {
    console.warn("Storefront revalidation failed", e);
  }
}

export function storefrontUrl(path = ""): string {
  return `${process.env.STOREFRONT_URL ?? "http://localhost:3000"}${path}`;
}
