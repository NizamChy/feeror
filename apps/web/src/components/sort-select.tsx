"use client";

import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";

export function SortSelect({
  options,
  value,
  hrefs,
}: {
  options: { value: string; label: string }[];
  value: string;
  hrefs: Record<string, string>;
}) {
  const router = useRouter();
  return (
    <label className="relative min-w-0 max-w-full">
      <span className="sr-only">Sort by</span>
      <select
        value={value}
        onChange={(e) => {
          const to = hrefs[e.target.value];
          if (to) router.push(to, { scroll: false });
        }}
        className="max-w-full appearance-none truncate rounded-full border border-line bg-surface py-2.5 pr-10 pl-4 text-sm font-medium outline-none hover:border-ink focus-visible:border-ink"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            Sort: {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={15}
        strokeWidth={1.75}
        className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2"
      />
    </label>
  );
}
