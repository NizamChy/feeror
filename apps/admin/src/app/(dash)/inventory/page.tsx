import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { adjustStock, AdminError } from "@ferror/core/admin";
import { and, asc, db, eq, ilike, or, schema, sql } from "@ferror/db";
import { requireRole } from "@/lib/auth";
import { refreshStorefront } from "@/lib/storefront";
import { card, inputCls, PageHeader, td, th } from "@/components/ui";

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
  try {
    await adjustStock({ ...parsed.data, actorId: user.id });
  } catch (e) {
    if (!(e instanceof AdminError)) throw e;
  }
  revalidatePath("/inventory");
  await refreshStorefront();
}

export default async function InventoryPage({ searchParams }: PageProps<"/inventory">) {
  await requireRole("staff");
  const sp = await searchParams;
  const low = sp.low === "1";
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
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
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link href="/inventory" className={`rounded px-3 py-1.5 text-sm ${!low ? "bg-ink text-bone" : "border border-line bg-white"}`}>
          All variants
        </Link>
        <Link href="/inventory?low=1" className={`rounded px-3 py-1.5 text-sm ${low ? "bg-ink text-bone" : "border border-line bg-white"}`}>
          Low stock
        </Link>
        <form className="ml-auto w-64">
          {low && <input type="hidden" name="low" value="1" />}
          <input name="q" defaultValue={q} placeholder="Product or SKU" className={inputCls} />
        </form>
      </div>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead className="border-b border-line">
            <tr>
              <th className={th}>Product</th>
              <th className={th}>Variant</th>
              <th className={th}>SKU</th>
              <th className={th}>In stock</th>
              <th className={th}>Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-paper">
                <td className={td}>
                  <Link href={`/products/${r.productId}`} className="hover:underline">
                    {r.title}
                  </Link>
                </td>
                <td className={td}>{Object.values(r.options).join(" / ")}</td>
                <td className={`${td} font-mono text-xs`}>{r.sku}</td>
                <td className={`${td} font-semibold tabular-nums ${r.stock === 0 ? "text-oxide" : r.stock <= r.threshold ? "text-amber-700" : ""}`}>
                  {r.stock}
                </td>
                <td className={td}>
                  <form action={adjustAction} className="flex items-center gap-2">
                    <input type="hidden" name="variantId" value={r.id} />
                    <input name="delta" type="number" placeholder="+10" required className={`${inputCls} w-20`} />
                    <select name="reason" className={`${inputCls} w-32`}>
                      <option value="restock">Restock</option>
                      <option value="adjustment">Correction</option>
                    </select>
                    <button className="rounded border border-line px-3 py-1.5 text-xs hover:border-ink">Apply</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-12 text-center text-sm text-stone">Nothing here.</p>}
      </div>
    </div>
  );
}
