"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { ProductCard as Card } from "@feeror/core/catalog";
import { ProductCard } from "../product-card";

export type ProductTab = { key: string; label: string; href: string; products: Card[] };

export function BestSellers({ tabs }: { tabs: ProductTab[] }) {
  const [key, setKey] = useState(tabs[0]?.key);
  const tab = tabs.find((t) => t.key === key) ?? tabs[0];
  if (!tab) return null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter by category"
          className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0"
        >
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={t.key === tab.key}
              data-active={t.key === tab.key}
              onClick={() => setKey(t.key)}
              className="chip shrink-0 px-5 py-2.5 text-sm"
            >
              {t.label}
            </button>
          ))}
        </div>
        <Link
          href={tab.href}
          className="group hidden items-center gap-2 text-sm font-semibold sm:flex"
        >
          View all
          <ArrowRight
            size={16}
            strokeWidth={1.75}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>

      <div
        key={tab.key}
        role="tabpanel"
        className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4"
      >
        {tab.products.slice(0, 8).map((p, i) => (
          <div key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 45}ms` }}>
            <ProductCard product={p} />
          </div>
        ))}
      </div>
      {tab.products.length === 0 && (
        <p className="py-16 text-center text-stone">Nothing here yet.</p>
      )}
    </div>
  );
}
