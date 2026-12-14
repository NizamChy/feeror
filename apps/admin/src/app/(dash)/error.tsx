"use client";

import { useEffect } from "react";
import { CircleAlert, RotateCcw } from "lucide-react";
import { btnPrimary, card } from "@/components/ui";

/** Keeps the shell and sidebar on screen when a page throws, with a way to retry. */
export default function DashError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg">
      <div role="alert" className={`${card} flex flex-col items-center px-6 py-12 text-center`}>
        <CircleAlert size={28} strokeWidth={1.75} className="text-danger" aria-hidden />
        <h1 className="mt-4 text-lg font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-stone">
          This page couldn&apos;t load. Your data is safe. Please try again.
          {error.digest && (
            <span className="mt-1 block font-mono text-xs">Ref: {error.digest}</span>
          )}
        </p>
        <button onClick={reset} className={`${btnPrimary} mt-6`}>
          <RotateCcw size={16} strokeWidth={1.75} aria-hidden />
          Try again
        </button>
      </div>
    </div>
  );
}
