"use client";

import { startTransition, useActionState } from "react";
import { CircleAlert, CircleCheck, Info, Lock, LoaderCircle } from "lucide-react";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@feeror/core";
import { btnPrimary, Field, inputCls } from "@/components/ui";
import { changeStatusAction } from "../actions";

export function StatusForm({ orderId, options }: { orderId: string; options: OrderStatus[] }) {
  const [state, action, pending] = useActionState(changeStatusAction, {});
  if (options.length === 0) {
    return (
      <p className="flex items-center gap-2 text-sm text-stone">
        <Lock size={16} strokeWidth={1.75} aria-hidden />
        This order is closed. No further changes.
      </p>
    );
  }
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <input type="hidden" name="orderId" value={orderId} />
      <Field label="New status">
        <select name="to" className={inputCls} defaultValue={options[0]}>
          {options.map((s) => (
            <option key={s} value={s}>
              Mark as {ORDER_STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Note (optional)">
        <textarea
          name="note"
          rows={2}
          placeholder="e.g. confirmed by phone"
          className={`${inputCls} resize-y`}
        />
      </Field>
      {state.error && (
        <p role="alert" className="flex items-center gap-1.5 text-sm text-danger">
          <CircleAlert size={16} strokeWidth={1.75} aria-hidden />
          {state.error}
        </p>
      )}
      {state.ok && (
        <p role="status" className="flex animate-fade-in items-center gap-1.5 text-sm text-success">
          <CircleCheck size={16} strokeWidth={1.75} aria-hidden />
          Status updated.
        </p>
      )}
      <button disabled={pending} className={`${btnPrimary} w-full`}>
        {pending && (
          <LoaderCircle size={16} strokeWidth={1.75} className="animate-spin" aria-hidden />
        )}
        {pending ? "Saving…" : "Update status"}
      </button>
      <p className="flex gap-1.5 text-xs text-stone">
        <Info size={14} strokeWidth={1.75} className="mt-px shrink-0" aria-hidden />
        Cancelling or returning puts items back in stock.
      </p>
    </form>
  );
}
