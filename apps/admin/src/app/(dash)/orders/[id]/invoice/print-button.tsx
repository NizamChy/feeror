"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn btn-dark mx-auto mt-10 flex print:hidden">
      <Printer size={16} strokeWidth={1.75} aria-hidden />
      Print invoice
    </button>
  );
}
