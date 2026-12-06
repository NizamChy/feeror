import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  buildCategoryTree,
  categoryAncestry,
  categoryDescendantIds,
  flattenCategoryTree,
  slugify,
} from "@feeror/core";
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

const isImageUrl = (url: string) => url.startsWith("/") || url.startsWith("https://");

async function saveCategory(formData: FormData) {
  "use server";
  await requireRole("manager");
  const parsed = z
    .object({
      id: z.union([z.uuid(), z.literal("")]),
      parentId: z.union([z.uuid(), z.literal("")]),
      name: z.string().trim().min(2).max(60),
      description: z.string().trim().max(300),
      imageUrl: z
        .string()
        .trim()
        .max(500)
        .refine((u) => !u || isImageUrl(u)),
      sortOrder: z.coerce.number().int().min(0).max(999),
      isVisible: z.boolean(),
    })
    .safeParse({
      id: formData.get("id") ?? "",
      parentId: formData.get("parentId") ?? "",
      name: formData.get("name"),
      description: formData.get("description") ?? "",
      imageUrl: formData.get("imageUrl") ?? "",
      sortOrder: formData.get("sortOrder") || 0,
      isVisible: formData.get("isVisible") === "on",
    });
  // The inputs carry the same limits, so this only trips on a tampered request.
  if (!parsed.success) return;
  const data = parsed.data;

  let parentId: string | null = data.parentId || null;
  if (parentId) {
    const all = await db.query.categories.findMany({
      columns: { id: true, parentId: true },
    });
    // The parent must exist and must not be the category itself or one of its descendants,
    // or the menu would loop.
    const invalid =
      !all.some((c) => c.id === parentId) ||
      (data.id && categoryDescendantIds(all, data.id).includes(parentId));
    if (invalid) parentId = null;
  }

  const values = {
    name: data.name,
    parentId,
    description: data.description || null,
    imageUrl: data.imageUrl || null,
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
  revalidatePath("/products");
  await refreshStorefront();
}

export default async function CategoriesPage() {
  const user = await requireRole("staff");
  const canEdit = user.role !== "staff";
  const flat = await db
    .select({
      id: schema.categories.id,
      parentId: schema.categories.parentId,
      name: schema.categories.name,
      slug: schema.categories.slug,
      description: schema.categories.description,
      imageUrl: schema.categories.imageUrl,
      sortOrder: schema.categories.sortOrder,
      isVisible: schema.categories.isVisible,
      products:
        sql<number>`(select count(*) from products p where p.category_id = ${schema.categories.id})`.mapWith(
          Number,
        ),
    })
    .from(schema.categories)
    .orderBy(asc(schema.categories.sortOrder), asc(schema.categories.name));
  const categories = flattenCategoryTree(buildCategoryTree(flat));
  const pathOf = (id: string) =>
    categoryAncestry(flat, id)
      .map((c) => c.name)
      .join(" › ");
  const parentOptions = categories.map((c) => ({ id: c.id, label: pathOf(c.id) }));

  const cols =
    "grid grid-cols-[minmax(170px,1.2fr)_minmax(150px,1fr)_68px_56px_64px_80px] items-center gap-3";

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Categories"
        description="Top-level categories (no parent) are the storefront menu. Their sub-categories open in the menu panel on hover: children as column headings, grandchildren as links below them."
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
          <div className="min-w-[760px]">
            <div
              className={`${cols} border-b border-line px-5 py-3 text-xs font-medium text-stone`}
            >
              <span>Name</span>
              <span>Parent</span>
              <span>Order</span>
              <span>Visible</span>
              <span>Products</span>
              <span className="sr-only">Actions</span>
            </div>
            <ul className="divide-y divide-line">
              {categories.map((c) => {
                // A category cannot sit under itself or anything beneath it.
                const blocked = new Set(categoryDescendantIds(flat, c.id));
                return (
                  <li key={c.id} className="px-5 py-3 transition-colors hover:bg-canvas/50">
                    <form action={saveCategory} className={`${cols} gap-y-2`}>
                      <input type="hidden" name="id" value={c.id} />
                      <span style={{ paddingLeft: `${c.depth * 20}px` }} className="flex gap-2">
                        {c.depth > 0 && (
                          <span aria-hidden className="mt-2 text-stone">
                            └
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <input
                            name="name"
                            required
                            minLength={2}
                            maxLength={60}
                            defaultValue={c.name}
                            disabled={!canEdit}
                            aria-label={`Name for ${c.name}`}
                            className={`${inputSm} w-full font-medium disabled:bg-transparent`}
                          />
                          <span className="mt-1 block pl-1 font-mono text-[11px] text-stone">
                            /c/{c.slug}
                          </span>
                        </span>
                      </span>
                      <select
                        name="parentId"
                        defaultValue={c.parentId ?? ""}
                        disabled={!canEdit}
                        aria-label={`Parent of ${c.name}`}
                        className={`${inputSm} disabled:bg-transparent`}
                      >
                        <option value="">— None (top level) —</option>
                        {parentOptions
                          .filter((o) => !blocked.has(o.id))
                          .map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.label}
                            </option>
                          ))}
                      </select>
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
                      <span
                        style={{ paddingLeft: `${c.depth * 20}px` }}
                        className="col-span-6 grid gap-3 sm:grid-cols-2"
                      >
                        <input
                          name="description"
                          maxLength={300}
                          defaultValue={c.description ?? ""}
                          disabled={!canEdit}
                          placeholder="Description (optional)"
                          aria-label={`Description for ${c.name}`}
                          className={`${inputSm} disabled:bg-transparent`}
                        />
                        <input
                          name="imageUrl"
                          type="text"
                          maxLength={500}
                          pattern="(https://|/).*"
                          title="Must start with https:// or /"
                          defaultValue={c.imageUrl ?? ""}
                          disabled={!canEdit}
                          placeholder={
                            c.depth === 0
                              ? "Menu & banner image URL (https://…)"
                              : "Banner image URL (optional)"
                          }
                          aria-label={`Image URL for ${c.name}`}
                          className={`${inputSm} disabled:bg-transparent`}
                        />
                      </span>
                    </form>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {canEdit && (
        <section className={`${card} mt-6`}>
          <CardHeader title="Add category" />
          <form
            action={saveCategory}
            className="grid items-end gap-4 p-5 sm:p-6 md:grid-cols-[1fr_1fr_90px_auto_auto]"
          >
            <input type="hidden" name="id" value="" />
            <Field label="Name">
              <input name="name" required minLength={2} maxLength={60} className={inputCls} />
            </Field>
            <Field label="Parent">
              <select name="parentId" defaultValue="" className={inputCls}>
                <option value="">— None (top level) —</option>
                {parentOptions.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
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
            <div className="grid gap-4 md:col-span-5 md:grid-cols-2">
              <Field label="Description">
                <input
                  name="description"
                  maxLength={300}
                  placeholder="Optional"
                  className={inputCls}
                />
              </Field>
              <Field label="Image URL">
                <input
                  name="imageUrl"
                  maxLength={500}
                  pattern="(https://|/).*"
                  title="Must start with https:// or /"
                  placeholder="https://… (shown in the menu panel and banner)"
                  className={inputCls}
                />
              </Field>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
