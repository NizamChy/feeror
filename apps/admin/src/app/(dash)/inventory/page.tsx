import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { adjustStock, AdminError } from "@feeror/core/admin";
import { and, asc, db, eq, ilike, or, schema, sql } from "@feeror/db";
import { requireRole } from "@/lib/auth";
import { SubmitButton } from "@/components/submit-button";
import { refreshStorefront } from "@/lib/storefront";
import { Boxes, CircleAlert, PackageCheck } from "lucide-react";
import {
  btnSecondary,
  btnSm,
  EmptyState,
  inputSm,
  PageHeader,
  SearchForm,
  tableWrap,
  td,
  th,
  tr,
} from "@/components/ui";

export const metadata: Metadata = { title: "Inventory" };

async function adjustAction(formData: FormData) {
  "use server";
  const user = await requireRole("staff");
  const parsed = z
    .object({
      variantId: z.uuid(),
      delta: z.coerce.number().int(),
      reason: z.enum(["restock", "adjustment"]),
    })
    .safeParse({
      variantId: formData.get("variantId"),
      delta: formData.get("delta"),
      reason: formData.get("reason"),
    });
  if (!parsed.success || parsed.data.delta === 0) return;
  let failed = false;
  try {
    await adjustStock({ ...parsed.data, actorId: user.id });
  } catch (e) {
    if (!(e instanceof AdminError)) throw e;
    failed = true;
  }
  revalidatePath("/inventory");
  if (failed) {
    // Stock changed since the page loaded (e.g. an order came in): say so instead of failing silently.
    const back = new URLSearchParams(String(formData.get("back") ?? ""));
    back.set("error", "below-zero");
    redirect(`/inventory?${back}`);
  }
  await refreshStorefront();
}

export default async function InventoryPage({ searchParams }: PageProps<"/inventory">) {
  const user = await requireRole("staff");
  const canEditProducts = user.role !== "staff";
  const sp = await searchParams;
  const low = sp.low === "1";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const back = new URLSearchParams({ ...(low && { low: "1" }), ...(q && { q }) }).toString();
  const v = schema.productVariants;
  const p = schema.products;

  const rows = await db
    .select({
      id: v.id,
      sku: v.sku,
      options: v.options,
      stock: v.stock,
      threshold: v.lowStockThreshold,
      productId: p.id,
      title: p.title,
    })
    .from(v)
    .innerJoin(p, eq(p.id, v.productId))
    .where(
      and(
        eq(v.isActive, true),
        low ? sql`${v.stock} <= ${v.lowStockThreshold}` : undefined,
        q ? or(ilike(p.title, `%${q}%`), ilike(v.sku, `%${q}%`)) : undefined,
      ),
    )
    .orderBy(asc(v.stock), asc(p.title))
    .limit(300);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Inventory" description="Lowest stock first. Every change is logged." />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <nav aria-label="Filter inventory" className="flex flex-wrap gap-2">
          <Link
            href="/inventory"
            className="chip"
            data-active={!low}
            aria-current={!low ? "page" : undefined}
          >
            All variants
          </Link>
          <Link
            href="/inventory?low=1"
            className="chip"
            data-active={low}
            aria-current={low ? "page" : undefined}
          >
            Low stock
          </Link>
        </nav>
        <SearchForm
          label="Search inventory"
          placeholder="Product or SKU"
          defaultValue={q}
          keep={{ low: low ? "1" : undefined }}
          className="sm:ml-auto"
        />
      </div>
      {sp.error === "below-zero" && (
        <p
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-xl border border-oxide/30 bg-oxide/5 px-4 py-3 text-sm text-oxide-dark"
        >
          <CircleAlert size={16} strokeWidth={1.75} aria-hidden />
          That change would take stock below zero. The numbers below are current; please try again.
        </p>
      )}
      <div className={tableWrap}>
        {rows.length === 0 ? (
          <EmptyState
            icon={low ? PackageCheck : Boxes}
            title={low ? "Nothing is running low" : "No variants found"}
            description={
              q
                ? "Try a different product name or SKU."
                : low
                  ? "Every active variant is above its low-stock threshold."
                  : undefined
            }
            action={
              q || low ? (
                <Link href="/inventory" className={`${btnSecondary} ${btnSm}`}>
                  Show all variants
                </Link>
              ) : undefined
            }
          />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className={th}>Product</th>
                <th className={th}>Variant</th>
                <th className={th}>SKU</th>
                <th className={th}>In stock</th>
                <th className={th}>Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => {
                const label = Object.values(r.options).join(" / ");
                return (
                  <tr key={r.id} className={tr}>
                    <td className={td}>
                      {canEditProducts ? (
                        <Link
                          href={`/products/${r.productId}`}
                          className="font-medium hover:underline"
                        >
                          {r.title}
                        </Link>
                      ) : (
                        <span className="font-medium">{r.title}</span>
                      )}
                    </td>
                    <td className={`${td} whitespace-nowrap`}>{label}</td>
                    <td className={`${td} font-mono text-xs text-stone`}>{r.sku}</td>
                    <td className={td}>
                      <span
                        className={`inline-flex min-w-10 justify-center rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ${
                          r.stock === 0
                            ? "bg-oxide/10 text-oxide-dark"
                            : r.stock <= r.threshold
                              ? "bg-amber-50 text-amber-900"
                              : "bg-canvas text-ink"
                        }`}
                        title={
                          r.stock === 0
                            ? "Out of stock"
                            : r.stock <= r.threshold
                              ? "Low stock"
                              : undefined
                        }
                      >
                        {r.stock}
                      </span>
                    </td>
                    <td className={td}>
                      <form action={adjustAction} className="flex items-center gap-2">
                        <input type="hidden" name="variantId" value={r.id} />
                        <input type="hidden" name="back" value={back} />
                        <input
                          name="delta"
                          type="number"
                          placeholder="+10"
                          required
                          step={1}
                          min={-r.stock}
                          max={100000}
                          aria-label={`Change stock for ${r.title} ${label}`}
                          className={`${inputSm} w-20`}
                        />
                        <select name="reason" aria-label="Reason" className={`${inputSm} w-32`}>
                          <option value="restock">Restock</option>
                          <option value="adjustment">Correction</option>
                        </select>
                        <SubmitButton
                          className={`${btnSecondary} !px-4 !py-2 !text-xs`}
                          doneLabel="Done"
                        >
                          Apply
                        </SubmitButton>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
