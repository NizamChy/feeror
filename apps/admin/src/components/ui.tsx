import Link from "next/link";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@ferror/core";

export const inputCls =
  "w-full rounded border border-line bg-white px-3 py-2 text-sm outline-none focus:border-ink";
export const btnPrimary =
  "rounded bg-ink px-4 py-2 text-sm text-bone hover:bg-oxide disabled:bg-stone disabled:cursor-not-allowed";
export const btnSecondary = "rounded border border-line bg-white px-4 py-2 text-sm hover:border-ink";
export const card = "rounded border border-line bg-white";
export const th = "px-4 py-2.5 text-left text-xs font-medium tracking-wide text-stone uppercase";
export const td = "px-4 py-3 align-middle";

export function PageHeader({
  title,
  description,
  action,
  back,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {back && (
          <Link href={back.href} className="mb-2 inline-block text-xs text-stone hover:text-ink">
            ← {back.label}
          </Link>
        )}
        <h1 className="font-display text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-stone">{description}</p>}
      </div>
      {action}
    </div>
  );
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-sky-100 text-sky-900",
  packed: "bg-indigo-100 text-indigo-900",
  shipped: "bg-violet-100 text-violet-900",
  delivered: "bg-emerald-100 text-emerald-900",
  cancelled: "bg-stone/20 text-iron",
  returned: "bg-oxide/15 text-oxide",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block text-sm ${className}`}>
      <span className="mb-1 block font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-stone">{hint}</span>}
    </label>
  );
}

export function formatDate(d: Date) {
  return d.toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
