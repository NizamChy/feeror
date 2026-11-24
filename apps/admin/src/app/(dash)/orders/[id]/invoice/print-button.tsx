"use client";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="mx-auto mt-8 block rounded bg-ink px-6 py-2 text-sm text-bone print:hidden"
    >
      Print
    </button>
  );
}
