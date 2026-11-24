import type { Metadata } from "next";
import { asc, db, schema } from "@ferror/db";
import { requireRole } from "@/lib/auth";
import { ActionForm } from "@/components/action-form";
import { card, Field, inputCls, PageHeader } from "@/components/ui";
import { createProductAction } from "../actions";
import { ProductFields } from "../product-fields";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  await requireRole("manager");
  const [categories, sizeGuides] = await Promise.all([
    db.query.categories.findMany({ orderBy: asc(schema.categories.sortOrder) }),
    db.query.sizeGuides.findMany(),
  ]);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader back={{ href: "/products", label: "Products" }} title="Add product" />
      <ActionForm action={createProductAction} submitLabel="Create product">
        <section className={`${card} p-5`}>
          <ProductFields
            d={{ sizes: ["S", "M", "L", "XL", "XXL"], status: "draft" }}
            categories={categories}
            sizeGuides={sizeGuides}
          />
        </section>
        <section className={`${card} mt-4 p-5`}>
          <h2 className="mb-1 font-medium">Pricing and stock</h2>
          <p className="mb-4 text-sm text-stone">
            Applied to every size × colour variant. You can fine-tune each variant after creating.
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Price (৳)">
              <input name="price" type="number" min="1" step="1" required className={inputCls} />
            </Field>
            <Field label="Compare-at price (৳)" hint="Optional. Shows as a sale.">
              <input name="compareAt" type="number" min="0" step="1" className={inputCls} />
            </Field>
            <Field label="Starting stock per variant">
              <input name="stock" type="number" min="0" step="1" defaultValue={0} className={inputCls} />
            </Field>
          </div>
        </section>
        <section className={`${card} mt-4 p-5`}>
          <Field label="Image URLs" hint="One per line. Cloudinary or Unsplash https:// links. Direct upload arrives in Phase 2.">
            <textarea name="images" rows={3} className={inputCls} placeholder="https://…" />
          </Field>
        </section>
      </ActionForm>
    </div>
  );
}
