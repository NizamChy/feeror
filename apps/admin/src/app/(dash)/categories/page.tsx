import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { slugify } from "@feeror/core";
import { asc, db, eq, schema, sql } from "@feeror/db";
import { requireRole } from "@/lib/auth";
import { SubmitButton } from "@/components/submit-button";
import { refreshStorefront } from "@/lib/storefront";
import { FolderTree, Plus } from "lucide-react";
import {
  btnPrimary,
  btnSecondary,
  card,
  CardHeader,
  EmptyState,
  Field,
  inputCls,
  inputSm,
  PageHeader,
} from "@/components/ui";

export const metadata: Metadata = { title: "Categories" };

async function saveCategory(formData: FormData) {
  "use server";
  await requireRole("manager");
  const parsed = z
    .object({
      id: z.union([z.uuid(), z.literal("")]),
      name: z.string().trim().min(2).max(60),
      description: z.string().trim().max(300),
      sortOrder: z.coerce.number().int().min(0).max(999),
      isVisible: z.boolean(),
    })
    .safeParse({
      id: formData.get("id") ?? "",
      name: formData.get("name"),
      description: formData.get("description") ?? "",
      sortOrder: formData.get("sortOrder") || 0,
      isVisible: formData.get("isVisible") === "on",
    });
  // The inputs carry the same limits, so this only trips on a tampered request.
  if (!parsed.success) return;
  const data = parsed.data;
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
      products:
        sql<number>`(select count(*) from products p where p.category_id = ${schema.categories.id})`.mapWith(
          Number,
        ),
    })
    .from(schema.categories)
    .orderBy(asc(schema.categories.sortOrder), asc(schema.categories.name));

  const cols =
    "grid grid-cols-[minmax(160px,1.2fr)_minmax(200px,2fr)_76px_64px_72px_88px] items-center gap-3";

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Categories"
        description="Categories appear in the storefront menu and filters."
      />
      <div className={`${card} animate-fade-up overflow-x-auto`}>
        {categories.length === 0 ? (
          <EmptyState
            icon={FolderTree}
            title="No categories yet"
            description={
              canEdit ? "Add your first category below." : "A manager can add categories."
            }
          />
        ) : (
          <div className="min-w-[720px]">
            <div
              className={`${cols} border-b border-line px-5 py-3 text-xs font-medium text-stone`}
            >
              <span>Name</span>
              <span>Description</span>
              <span>Order</span>
              <span>Visible</span>
              <span>Products</span>
              <span className="sr-only">Actions</span>
            </div>
            <ul className="divide-y divide-line">
              {categories.map((c) => (
                <li key={c.id} className="px-5 py-3 transition-colors hover:bg-canvas/50">
                  <form action={saveCategory} className={cols}>
                    <input type="hidden" name="id" value={c.id} />
                    <span>
                      <input
                        name="name"
                        required
                        minLength={2}
                        maxLength={60}
                        defaultValue={c.name}
                        disabled={!canEdit}
                        aria-label={`Name for ${c.name}`}
                        className={`${inputSm} font-medium disabled:bg-transparent`}
                      />
                      <span className="mt-1 block pl-1 font-mono text-[11px] text-stone">
                        /c/{c.slug}
                      </span>
                    </span>
                    <input
                      name="description"
                      maxLength={300}
                      defaultValue={c.description ?? ""}
                      disabled={!canEdit}
                      aria-label={`Description for ${c.name}`}
                      className={`${inputSm} disabled:bg-transparent`}
                    />
                    <input
                      name="sortOrder"
                      type="number"
                      min={0}
                      max={999}
                      defaultValue={c.sortOrder}
                      disabled={!canEdit}
                      aria-label={`Sort order for ${c.name}`}
                      className={`${inputSm} disabled:bg-transparent`}
                    />
                    <input
                      name="isVisible"
                      type="checkbox"
                      defaultChecked={c.isVisible}
                      disabled={!canEdit}
                      aria-label={`${c.name} visible in store`}
                      className="h-4 w-4 accent-ink"
                    />
                    <span className="text-stone tabular-nums">{c.products}</span>
                    {canEdit ? (
                      <SubmitButton className={`${btnSecondary} !px-4 !py-2 !text-xs`}>
                        Save
                      </SubmitButton>
                    ) : (
                      <span />
                    )}
                  </form>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {canEdit && (
        <section className={`${card} mt-6`}>
          <CardHeader title="Add category" />
          <form
            action={saveCategory}
            className="grid items-end gap-4 p-5 sm:p-6 md:grid-cols-[1fr_2fr_90px_auto_auto]"
          >
            <input type="hidden" name="id" value="" />
            <Field label="Name">
              <input name="name" required minLength={2} maxLength={60} className={inputCls} />
            </Field>
            <Field label="Description">
              <input
                name="description"
                maxLength={300}
                placeholder="Optional"
                className={inputCls}
              />
            </Field>
            <Field label="Order">
              <input
                name="sortOrder"
                type="number"
                min={0}
                max={999}
                defaultValue={categories.length + 1}
                className={inputCls}
              />
            </Field>
            <label className="flex h-[46px] items-center gap-2 text-sm">
              <input
                name="isVisible"
                type="checkbox"
                defaultChecked
                className="h-4 w-4 accent-ink"
              />{" "}
              Visible
            </label>
            <SubmitButton className={btnPrimary} pendingLabel="Adding" doneLabel="Added">
              <Plus size={18} strokeWidth={1.75} aria-hidden />
              Add
            </SubmitButton>
          </form>
        </section>
      )}
    </div>
  );
}
