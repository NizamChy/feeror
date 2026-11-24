"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@ferror/core";
import { AdminError, changeOrderStatus } from "@ferror/core/admin";
import { requireRole } from "@/lib/auth";
import { refreshStorefront } from "@/lib/storefront";

const schema = z.object({
  orderId: z.uuid(),
  to: z.enum(Object.keys(ORDER_STATUS_LABEL) as [OrderStatus, ...OrderStatus[]]),
  note: z.string().max(500).optional(),
});

type StatusState = { error?: string; ok?: boolean };

export async function changeStatusAction(
  _prev: StatusState,
  formData: FormData,
): Promise<StatusState> {
  const user = await requireRole("staff");
  const parsed = schema.safeParse({
    orderId: formData.get("orderId"),
    to: formData.get("to"),
    note: formData.get("note") ?? undefined,
  });
  if (!parsed.success) return { error: "Invalid request" };
  try {
    await changeOrderStatus({ ...parsed.data, actorId: user.id });
  } catch (e) {
    if (e instanceof AdminError) return { error: e.message };
    throw e;
  }
  revalidatePath(`/orders/${parsed.data.orderId}`);
  revalidatePath("/orders");
  // Cancelling or returning changes stock, which the storefront shows.
  if (parsed.data.to === "cancelled" || parsed.data.to === "returned") await refreshStorefront();
  return { ok: true };
}
