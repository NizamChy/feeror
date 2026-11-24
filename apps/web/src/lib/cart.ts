import "server-only";
import { cookies } from "next/headers";
import { CART_COOKIE, parseCart, serializeCart, type CartLine } from "@ferror/core";
import { getCartVariants } from "@ferror/core/catalog";

export async function readCart(): Promise<CartLine[]> {
  return parseCart((await cookies()).get(CART_COOKIE)?.value);
}

export async function writeCart(lines: CartLine[]) {
  (await cookies()).set(CART_COOKIE, serializeCart(lines), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export type CartItem = {
  variantId: string;
  quantity: number;
  title: string;
  slug: string;
  label: string;
  options: Record<string, string>;
  unitPrice: number;
  stock: number;
  image: string | null;
};

/** Cart lines joined with live product data. Lines for unavailable variants are dropped. */
export async function readCartItems(): Promise<CartItem[]> {
  const lines = await readCart();
  const variants = await getCartVariants(lines.map((l) => l.v));
  return lines.flatMap((line) => {
    const v = variants.find((x) => x.id === line.v);
    if (!v) return [];
    return [
      {
        variantId: v.id,
        quantity: line.q,
        title: v.product.title,
        slug: v.product.slug,
        label: Object.values(v.options).join(" / "),
        options: v.options,
        unitPrice: v.price,
        stock: v.stock,
        image:
          v.product.images.find((i) => i.colour === v.options.Colour)?.url ??
          v.product.images[0]?.url ??
          null,
      },
    ];
  });
}

/** Order numbers placed from this browser, so guests can view their confirmation page. */
export const ORDERS_COOKIE = "ferror_orders";

export async function rememberOrder(number: string) {
  const store = await cookies();
  const existing = (store.get(ORDERS_COOKIE)?.value ?? "").split(",").filter(Boolean);
  store.set(ORDERS_COOKIE, [number, ...existing].slice(0, 20).join(","), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}

export async function placedOrders(): Promise<string[]> {
  return ((await cookies()).get(ORDERS_COOKIE)?.value ?? "").split(",").filter(Boolean);
}
