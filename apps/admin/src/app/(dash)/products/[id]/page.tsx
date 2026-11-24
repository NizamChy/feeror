import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { asc, db, eq, schema } from "@ferror/db";
import { requireRole } from "@/lib/auth";
import { storefrontUrl } from "@/lib/storefront";
import { ActionForm } from "@/components/action-form";
import { btnSecondary, card, Field, inputCls, PageHeader } from "@/components/ui";
import {
  deleteProductAction,
  updateDetailsAction,
  updateImagesAction,
  updateVariantsAction,
} from "../actions";
import { ProductFields } from "../product-fields";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params, searchParams }: PageProps<"/products/[id]">) {
  const user = await requireRole("manager");
  const { id } = await params;
  const { created } = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();

  const [product, categories, sizeGuides] = await Promise.all([
    db.query.products.findFirst({
      where: eq(schema.products.id, id),
      with: {
        options: { orderBy: asc(schema.productOptions.position) },
        variants: { orderBy: asc(schema.productVariants.createdAt) },
        images: { orderBy: asc(schema.productImages.position) },
      },
    }),
    db.query.categories.findMany({ orderBy: asc(schema.categories.sortOrder) }),
    db.query.sizeGuides.findMany(),
  ]);
  if (!product) notFound();

  const opt = (name: string) => product.options.find((o) => o.name === name)?.values ?? [];
  const variants = [...product.variants].sort((a, b) => Number(b.isActive) - Number(a.isActive));

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <PageHeader
        back={{ href: "/products", label: "Products" }}
        title={product.title}
        description={created ? "Product created. Review variants and images below." : undefined}
        action={
          product.status === "active" ? (
            <a href={storefrontUrl(`/p/${product.slug}`)} target="_blank" rel="noreferrer" className={btnSecondary}>
              View in store ↗
            </a>
          ) : undefined
        }
      />

      <section className={`${card} p-5`}>
        <h2 className="mb-4 font-medium">Details</h2>
        <ActionForm action={updateDetailsAction} submitLabel="Save details">
          <input type="hidden" name="id" value={product.id} />
          <ProductFields
            d={{ ...product, sizes: opt("Size"), colours: opt("Colour") }}
            categories={categories}
            sizeGuides={sizeGuides}
          />
          <p className="mt-3 text-xs text-stone">
            Adding a size or colour creates new variants with 0 stock. Removing one hides its variants.
          </p>
        </ActionForm>
      </section>

      <section className={`${card} p-5`}>
        <h2 className="mb-4 font-medium">Variants ({variants.filter((v) => v.isActive).length} active)</h2>
        <ActionForm action={updateVariantsAction} submitLabel="Save variants">
          <input type="hidden" name="productId" value={product.id} />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-stone uppercase">
                  <th className="py-2 pr-3">Variant</th>
                  <th className="py-2 pr-3">SKU</th>
                  <th className="py-2 pr-3">Price ৳</th>
                  <th className="py-2 pr-3">Compare ৳</th>
                  <th className="py-2 pr-3">Stock</th>
                  <th className="py-2">On sale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {variants.map((v) => (
                  <tr key={v.id} className={v.isActive ? "" : "opacity-50"}>
                    <td className="py-2 pr-3 whitespace-nowrap">
                      <input type="hidden" name="variantId" value={v.id} />
                      {Object.values(v.options).join(" / ") || "Default"}
                    </td>
                    <td className="py-2 pr-3">
                      <input name={`sku_${v.id}`} defaultValue={v.sku} className={`${inputCls} min-w-36`} />
                    </td>
                    <td className="py-2 pr-3">
                      <input name={`price_${v.id}`} type="number" min="0" defaultValue={v.price / 100} className={`${inputCls} w-24`} />
                    </td>
                    <td className="py-2 pr-3">
                      <input name={`compareAt_${v.id}`} type="number" min="0" defaultValue={v.compareAtPrice ? v.compareAtPrice / 100 : ""} className={`${inputCls} w-24`} />
                    </td>
                    <td className="py-2 pr-3">
                      <input name={`stock_${v.id}`} type="number" min="0" defaultValue={v.stock} className={`${inputCls} w-20 ${v.stock <= v.lowStockThreshold ? "border-oxide" : ""}`} />
                    </td>
                    <td className="py-2">
                      <input name={`active_${v.id}`} type="checkbox" defaultChecked={v.isActive} className="h-4 w-4" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ActionForm>
      </section>

      <section className={`${card} p-5`}>
        <h2 className="mb-4 font-medium">Images</h2>
        <div className="mb-4 flex flex-wrap gap-2">
          {product.images.map((img) => (
            <div key={img.id} className="relative h-28 w-22 bg-paper">
              <Image src={img.url} alt="" fill sizes="88px" className="object-cover" />
              {img.colour && (
                <span className="absolute bottom-0 left-0 bg-ink/70 px-1 text-[10px] text-bone">{img.colour}</span>
              )}
            </div>
          ))}
        </div>
        <ActionForm action={updateImagesAction} submitLabel="Save images">
          <input type="hidden" name="productId" value={product.id} />
          <Field label="Image URLs, in display order" hint='One per line. Prefix with a colour to link it, e.g. "Black | https://…"'>
            <textarea
              name="images"
              rows={Math.max(3, product.images.length)}
              defaultValue={product.images.map((i) => (i.colour ? `${i.colour} | ${i.url}` : i.url)).join("\n")}
              className={`${inputCls} font-mono text-xs`}
            />
          </Field>
        </ActionForm>
      </section>

      {user.role === "admin" && (
        <section className={`${card} border-oxide/40 p-5`}>
          <h2 className="mb-1 font-medium text-oxide">Delete product</h2>
          <p className="mb-3 text-sm text-stone">
            Products that have been ordered are archived instead, so order history stays intact.
          </p>
          <form action={deleteProductAction}>
            <input type="hidden" name="id" value={product.id} />
            <label className="mb-3 flex items-center gap-2 text-sm">
              <input type="checkbox" name="confirm" required className="h-4 w-4" /> I understand this
              cannot be undone
            </label>
            <button className="rounded border border-oxide px-4 py-2 text-sm text-oxide hover:bg-oxide hover:text-bone">
              Delete product
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
