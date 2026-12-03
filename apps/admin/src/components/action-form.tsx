"use client";

import { startTransition, useActionState } from "react";
import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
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
    <form
      className={className}
      // Submit without React 19's automatic form reset, so typed values survive a validation error.
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
        startTransition(() => formAction(fd));
      }}
    >
      {children}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button disabled={pending} className={btnPrimary}>
          {pending && (
            <LoaderCircle size={16} strokeWidth={1.75} className="animate-spin" aria-hidden />
          )}
          {pending ? "Saving…" : submitLabel}
        </button>
        <p role="status" aria-live="polite" className="text-sm">
          {state.error && (
            <span className="inline-flex items-center gap-1.5 text-oxide">
              <CircleAlert size={16} strokeWidth={1.75} aria-hidden />
              {state.error}
            </span>
          )}
          {state.ok && !pending && (
            <span className="inline-flex animate-fade-in items-center gap-1.5 text-success">
              <CircleCheck size={16} strokeWidth={1.75} aria-hidden />
              {state.ok}
            </span>
          )}
        </p>
      </div>
    </form>
  );
}
