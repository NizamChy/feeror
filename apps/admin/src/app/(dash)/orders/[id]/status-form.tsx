"use client";

import { useActionState } from "react";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@ferror/core";
import { btnPrimary, inputCls } from "@/components/ui";
import { changeStatusAction } from "../actions";

export function StatusForm({ orderId, options }: { orderId: string; options: OrderStatus[] }) {
  const [state, action, pending] = useActionState(changeStatusAction, {});
  if (options.length === 0) {
    return <p className="text-sm text-stone">This order is closed. No further changes.</p>;
  }
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <select name="to" className={inputCls} defaultValue={options[0]}>
        {options.map((s) => (
          <option key={s} value={s}>
            Mark as {ORDER_STATUS_LABEL[s]}
          </option>
        ))}
      </select>
      <textarea name="note" rows={2} placeholder="Note (optional), e.g. confirmed by phone" className={inputCls} />
      {state.error && <p className="text-sm text-oxide">{state.error}</p>}
      {state.ok && <p className="text-sm text-emerald-700">Status updated.</p>}
      <button disabled={pending} className={`${btnPrimary} w-full`}>
        {pending ? "Saving…" : "Update status"}
      </button>
      <p className="text-xs text-stone">Cancelling or returning puts items back in stock.</p>
    </form>
  );
}
