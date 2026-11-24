import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { slugify } from "@ferror/core";
import { asc, db, eq, schema, sql } from "@ferror/db";
import { requireRole } from "@/lib/auth";
import { refreshStorefront } from "@/lib/storefront";
import { btnPrimary, card, inputCls, PageHeader, td, th } from "@/components/ui";

export const metadata: Metadata = { title: "Categories" };

async function saveCategory(formData: FormData) {
  "use server";
  await requireRole("manager");
  const data = z
    .object({
      id: z.union([z.uuid(), z.literal("")]),
      name: z.string().trim().min(2).max(60),
      description: z.string().trim().max(300),
      sortOrder: z.coerce.number().int().min(0).max(999),
      isVisible: z.boolean(),
    })
    .parse({
      id: formData.get("id") ?? "",
      name: formData.get("name"),
      description: formData.get("description") ?? "",
      sortOrder: formData.get("sortOrder") || 0,
      isVisible: formData.get("isVisible") === "on",
    });
  const values = {
    name: data.name,
    description: data.description || null,
    sortOrder: data.sortOrder,
    isVisible: data.isVisible,
  };
  if (data.id) {
    await db.update(schema.categories).set(values).where(eq(schema.categories.id, data.id));
  } else {
    let slug = slugify(data.name);
    const clash = await db.query.categories.findFirst({ where: eq(schema.categories.slug, slug) });
    if (clash) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
    await db.insert(schema.categories).values({ ...values, slug });
  }
  revalidatePath("/categories");
  await refreshStorefront();
}

export default async function CategoriesPage() {
  const user = await requireRole("staff");
  const canEdit = user.role !== "staff";
  const categories = await db
    .select({
      id: schema.categories.id,
      name: schema.categories.name,
      slug: schema.categories.slug,
      description: schema.categories.description,
      sortOrder: schema.categories.sortOrder,
      isVisible: schema.categories.isVisible,
      products: sql<number>`(select count(*) from products p where p.category_id = ${schema.categories.id})`.mapWith(Number),
    })
    .from(schema.categories)
    .orderBy(asc(schema.categories.sortOrder), asc(schema.categories.name));

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Categories" description="Categories appear in the storefront menu and filters." />
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead className="border-b border-line">
            <tr>
              <th className={th}>Name</th>
              <th className={th}>Description</th>
              <th className={th}>Order</th>
              <th className={th}>Visible</th>
              <th className={th}>Products</th>
              <th className={th} />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {categories.map((c) => (
              <tr key={c.id}>
                <td className={td} colSpan={6}>
                  <form action={saveCategory} className="grid grid-cols-[1.2fr_2fr_70px_60px_70px_auto] items-center gap-3">
                    <input type="hidden" name="id" value={c.id} />
                    <span>
                      <input name="name" defaultValue={c.name} disabled={!canEdit} className={inputCls} />
                      <span className="mt-1 block text-xs text-stone">/c/{c.slug}</span>
                    </span>
                    <input name="description" defaultValue={c.description ?? ""} disabled={!canEdit} className={inputCls} />
                    <input name="sortOrder" type="number" defaultValue={c.sortOrder} disabled={!canEdit} className={inputCls} />
                    <input name="isVisible" type="checkbox" defaultChecked={c.isVisible} disabled={!canEdit} className="h-4 w-4" />
                    <span className="text-stone">{c.products}</span>
                    {canEdit && <button className="rounded border border-line px-3 py-1.5 text-xs hover:border-ink">Save</button>}
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {canEdit && (
        <section className={`${card} mt-6 p-5`}>
          <h2 className="mb-4 font-medium">Add category</h2>
          <form action={saveCategory} className="grid items-end gap-3 md:grid-cols-[1fr_2fr_90px_auto_auto]">
            <input type="hidden" name="id" value="" />
            <input name="name" required placeholder="Name" className={inputCls} />
            <input name="description" placeholder="Description (optional)" className={inputCls} />
            <input name="sortOrder" type="number" defaultValue={categories.length + 1} className={inputCls} />
            <label className="flex items-center gap-2 text-sm">
              <input name="isVisible" type="checkbox" defaultChecked className="h-4 w-4" /> Visible
            </label>
            <button className={btnPrimary}>Add</button>
          </form>
        </section>
      )}
    </div>
  );
}
