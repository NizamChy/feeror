"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Check, LoaderCircle } from "lucide-react";

/**
 * Submit button for server-action forms: spins while the action runs,
 * then shows a short "done" tick so the click is clearly acknowledged.
 */
export function SubmitButton({
  children,
  className = "",
  pendingLabel,
  doneLabel = "Saved",
}: {
  children: React.ReactNode;
  className?: string;
  pendingLabel?: string;
  doneLabel?: string | null;
}) {
  const { pending } = useFormStatus();
  const [done, setDone] = useState(false);
  const was = useRef(false);

  // pending true -> false means the action just finished.
  useEffect(() => {
    if (was.current && !pending && doneLabel) setDone(true);
    was.current = pending;
  }, [pending, doneLabel]);

  // Own effect so a re-run of the one above can never cancel the reset.
  useEffect(() => {
    if (!done) return;
    const t = window.setTimeout(() => setDone(false), 1600);
    return () => window.clearTimeout(t);
  }, [done]);

  return (
    <button disabled={pending} aria-busy={pending} className={className}>
      {pending ? (
        <>
          <LoaderCircle size={14} strokeWidth={2} className="animate-spin" aria-hidden />
          {pendingLabel ?? children}
        </>
      ) : done ? (
        <span className="inline-flex animate-pop items-center gap-1.5">
          <Check size={14} strokeWidth={2.25} aria-hidden />
          {doneLabel}
        </span>
      ) : (
        children
      )}
    </button>
  );
}
