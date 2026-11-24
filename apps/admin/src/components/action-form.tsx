"use client";

import { useActionState } from "react";
import { btnPrimary } from "./ui";

type State = { error?: string; ok?: string };

/** A form bound to a server action, with a status line and submit button. */
export function ActionForm({
  action,
  children,
  submitLabel,
  className = "",
}: {
  action: (prev: State, formData: FormData) => Promise<State>;
  children: React.ReactNode;
  submitLabel: string;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className={className}>
      {children}
      <div className="mt-4 flex items-center gap-4">
        <button disabled={pending} className={btnPrimary}>
          {pending ? "Saving…" : submitLabel}
        </button>
        <p role="status" className="text-sm">
          {state.error && <span className="text-oxide">{state.error}</span>}
          {state.ok && !pending && <span className="text-emerald-700">{state.ok}</span>}
        </p>
      </div>
    </form>
  );
}
