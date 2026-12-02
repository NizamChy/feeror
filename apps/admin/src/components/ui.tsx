import Form from "next/form";
import Link from "next/link";
import { ArrowLeft, Search, type LucideIcon } from "lucide-react";
import { ORDER_STATUS_LABEL, type OrderStatus } from "@ferror/core";

/* Class tokens. Kept as strings so pages can compose them freely. */
export const inputCls = "field";
/** Compact field for inline table forms. */
export const inputSm = "field !rounded-lg !px-3 !py-2";
export const btnPrimary = "btn btn-dark";
export const btnSecondary = "btn btn-light";
/** Smaller pill size, combine with btnPrimary / btnSecondary. */
export const btnSm = "!px-4 !py-2 !text-[13px]";
export const btnDanger =
  "btn border border-oxide/50 text-oxide hover:bg-oxide hover:text-surface hover:border-oxide";
export const card = "rounded-2xl border border-line bg-surface";
/** Scrollable table container: header stays visible while rows scroll. */
export const tableWrap = "max-h-[70vh] overflow-auto rounded-2xl border border-line bg-surface";
export const th =
  "sticky top-0 z-10 bg-surface px-4 py-3 text-left text-xs font-medium whitespace-nowrap text-stone shadow-[inset_0_-1px_0_var(--color-line)]";
export const td = "px-4 py-3 align-middle";
export const tr = "transition-colors hover:bg-canvas/70";

export const iconProps = { size: 18, strokeWidth: 1.75, "aria-hidden": true } as const;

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
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && (
          <Link
            href={back.href}
            className="mb-3 inline-flex items-center gap-1.5 text-sm text-stone transition-colors hover:text-ink"
          >
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden />
            {back.label}
          </Link>
        )}
        <h1 className="font-display text-3xl leading-tight sm:text-4xl">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-stone">{description}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

/** Title row at the top of a card. */
export function CardHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
      <div>
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-stone">{description}</p>}
      </div>
      {action}
    </div>
  );
}

const STATUS_STYLE: Record<OrderStatus, { pill: string; dot: string }> = {
  pending: { pill: "bg-amber-50 text-amber-900", dot: "bg-amber-500" },
  confirmed: { pill: "bg-sky-50 text-sky-900", dot: "bg-sky-500" },
  packed: { pill: "bg-indigo-50 text-indigo-900", dot: "bg-indigo-500" },
  shipped: { pill: "bg-violet-50 text-violet-900", dot: "bg-violet-500" },
  delivered: { pill: "bg-emerald-50 text-emerald-900", dot: "bg-success" },
  cancelled: { pill: "bg-mist text-iron", dot: "bg-stone" },
  returned: { pill: "bg-oxide/10 text-oxide-dark", dot: "bg-oxide" },
};

function Pill({ className, dot, children }: { className: string; dot: string; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden />
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const s = STATUS_STYLE[status];
  return (
    <Pill className={s.pill} dot={s.dot}>
      {ORDER_STATUS_LABEL[status]}
    </Pill>
  );
}

const PRODUCT_STATUS: Record<string, { pill: string; dot: string; label: string }> = {
  active: { pill: "bg-emerald-50 text-emerald-900", dot: "bg-success", label: "Active" },
  draft: { pill: "bg-amber-50 text-amber-900", dot: "bg-amber-500", label: "Draft" },
  archived: { pill: "bg-mist text-iron", dot: "bg-stone", label: "Archived" },
};

export function ProductStatusBadge({ status }: { status: string }) {
  const s = PRODUCT_STATUS[status] ?? PRODUCT_STATUS.archived;
  return (
    <Pill className={s.pill} dot={s.dot}>
      {s.label}
    </Pill>
  );
}

export function StatTile({
  label,
  value,
  href,
  icon: Icon,
  hint,
}: {
  label: string;
  value: string;
  href: string;
  icon: LucideIcon;
  hint?: string;
}) {
  return (
    <Link
      href={href}
      className={`${card} group flex flex-col gap-4 p-5 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-ink hover:shadow-[0_8px_24px_-12px_rgb(18_18_18/0.25)] active:translate-y-0 active:scale-[0.99]`}
    >
      <span className="flex items-center justify-between">
        <span className="text-sm text-stone">{label}</span>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-canvas text-iron transition-colors duration-300 group-hover:bg-ink group-hover:text-surface">
          <Icon {...iconProps} />
        </span>
      </span>
      <span>
        <span className="block text-3xl font-semibold tracking-tight tabular-nums">{value}</span>
        {hint && <span className="mt-1 block text-xs text-stone">{hint}</span>}
      </span>
    </Link>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-canvas text-iron">
        <Icon size={22} strokeWidth={1.75} aria-hidden />
      </span>
      <p className="mt-4 font-medium">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-stone">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** GET search form. Extra params (e.g. the active filter) are kept as hidden inputs. */
export function SearchForm({
  label,
  placeholder,
  defaultValue,
  keep = {},
  className = "",
}: {
  label: string;
  placeholder: string;
  defaultValue?: string;
  keep?: Record<string, string | undefined>;
  className?: string;
}) {
  return (
    <Form action="" role="search" className={`relative w-full sm:w-72 ${className}`}>
      {Object.entries(keep).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <Search
        size={16}
        strokeWidth={1.75}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-stone"
      />
      <input
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-label={label}
        className="field !rounded-full !py-2.5 !pl-10"
      />
    </Form>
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
      <span className="mb-1.5 block text-[13px] font-medium text-iron">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-stone">{hint}</span>}
    </label>
  );
}

export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]!.toUpperCase())
      .join("") || "?"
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

/* ---------- Loading skeletons (used by each route's loading.tsx) ---------- */

export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`skeleton block ${className}`} />;
}

/** Wraps a skeleton page: announces loading to screen readers and fades in only if loading is slow. */
export function LoadingPage({ children, width = "max-w-6xl" }: { children: React.ReactNode; width?: string }) {
  return (
    <div role="status" aria-label="Loading" className={`mx-auto ${width} animate-[fade-in_0.3s_ease_0.08s_both]`}>
      {children}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export function PageHeaderSkeleton({ action = false, back = false }: { action?: boolean; back?: boolean }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-3">
        {back && <Skeleton className="h-4 w-24" />}
        <Skeleton className="h-9 w-56 sm:h-10" />
        <Skeleton className="h-4 w-72 max-w-[70vw]" />
      </div>
      {action && <Skeleton className="h-11 w-36 rounded-full" />}
    </div>
  );
}

export function FilterBarSkeleton({ chips = 4 }: { chips?: number }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: chips }, (_, i) => (
          <Skeleton key={i} className="h-9 w-20 rounded-full" />
        ))}
      </div>
      <Skeleton className="h-11 w-full rounded-full sm:ml-auto sm:w-72" />
    </div>
  );
}

export function TableSkeleton({ rows = 8, cols = 5, thumb = false }: { rows?: number; cols?: number; thumb?: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex gap-6 border-b border-line px-4 py-3.5">
        {Array.from({ length: cols }, (_, i) => (
          <Skeleton key={i} className={`h-3 ${i === 0 ? "w-32" : "w-16"}`} />
        ))}
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex items-center gap-6 px-4 py-3.5">
            <span className="flex w-56 shrink-0 items-center gap-3">
              {thumb && <Skeleton className="h-14 w-11 shrink-0" />}
              <Skeleton className="h-4 flex-1" />
            </span>
            {Array.from({ length: cols - 1 }, (_, c) => (
              <Skeleton key={c} className={`h-4 ${c === cols - 2 ? "ml-auto w-20" : "w-16"} ${c > 1 ? "hidden md:block" : ""}`} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardSkeleton({ lines = 4, className = "" }: { lines?: number; className?: string }) {
  return (
    <div className={`${card} overflow-hidden ${className}`}>
      <div className="border-b border-line px-5 py-4">
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="space-y-4 p-5">
        {Array.from({ length: lines }, (_, i) => (
          <Skeleton key={i} className={`h-4 ${i % 3 === 2 ? "w-2/3" : "w-full"}`} />
        ))}
      </div>
    </div>
  );
}
