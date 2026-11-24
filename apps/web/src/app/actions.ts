"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { addToCart, setLineQty } from "@ferror/core";
import { CheckoutError, checkoutSchema, placeOrder } from "@ferror/core/checkout";
import { getCartVariants } from "@ferror/core/catalog";
import { readCart, rememberOrder, writeCart } from "@/lib/cart";
import { getUser } from "@/lib/session";

export type ActionState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };

const addSchema = z.object({
  variantId: z.uuid(),
  quantity: z.coerce.number().int().min(1).max(10),
});

export async function addToCartAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = addSchema.safeParse({
    variantId: formData.get("variantId"),
    quantity: formData.get("quantity") ?? 1,
  });
  if (!parsed.success) return { error: "Choose a size and colour" };

  const [variant] = await getCartVariants([parsed.data.variantId]);
  if (!variant) return { error: "This item is no longer available" };

  const lines = await readCart();
  const inBag = lines.find((l) => l.v === variant.id)?.q ?? 0;
  if (inBag + parsed.data.quantity > variant.stock) {
    return {
      error:
        variant.stock === 0 ? "Sold out" : `Only ${variant.stock} in stock (${inBag} in your bag)`,
    };
  }
  await writeCart(addToCart(lines, variant.id, parsed.data.quantity));
  return { ok: true };
}

export async function updateCartQtyAction(formData: FormData) {
  const variantId = String(formData.get("variantId") ?? "");
  const quantity = Number(formData.get("quantity") ?? 0);
  await writeCart(setLineQty(await readCart(), variantId, quantity));
}

export async function checkoutAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = checkoutSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    email: formData.get("email") ?? "",
    division: formData.get("division"),
    district: formData.get("district"),
    area: formData.get("area"),
    line1: formData.get("line1"),
    note: formData.get("note") ?? "",
    paymentMethod: "cod",
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { error: "Please check the highlighted fields", fieldErrors };
  }

  let number: string;
  try {
    const user = await getUser();
    const order = await placeOrder({ lines: await readCart(), input: parsed.data, userId: user?.id });
    number = order.number;
  } catch (e) {
    if (e instanceof CheckoutError) return { error: e.message };
    console.error("checkout failed", e);
    return { error: "Something went wrong placing your order. Please try again." };
  }

  await writeCart([]);
  await rememberOrder(number);
  redirect(`/order/${number}`);
}
