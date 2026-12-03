import type { Metadata } from "next";
import Image from "next/image";
import { displayImage } from "@feeror/core/demo-photos";
import { notFound } from "next/navigation";
import { asc, db, eq, schema } from "@feeror/db";
import { requireRole } from "@/lib/auth";
import { SubmitButton } from "@/components/submit-button";
import { storefrontUrl } from "@/lib/storefront";
import { ActionForm } from "@/components/action-form";
import { ArrowUpRight, Trash2 } from "lucide-react";
import {
  btnDanger,
  btnSecondary,
  btnSm,
  card,
  CardHeader,
  Field,
  inputCls,
  inputSm,
  PageHeader,
  ProductStatusBadge,
} from "@/components/ui";
import {
  deleteProductAction,
  updateDetailsAction,
  updateImagesAction,
  updateVariantsAction,
} from "../actions";
import { ProductFields } from "../product-fields";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({
  params,
  searchParams,
}: PageProps<"/products/[id]">) {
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
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        back={{ href: "/products", label: "Products" }}
        title={product.title}
        description={created ? "Product created. Review variants and images below." : undefined}
        action={
          <>
            <ProductStatusBadge status={product.status} />
            {product.status === "active" && (
              <a
                href={storefrontUrl(`/p/${product.slug}`)}
                target="_blank"
                rel="noreferrer"
                className={`${btnSecondary} ${btnSm}`}
              >
                View in store
                <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden />
              </a>
            )}
          </>
        }
      />

      <section className={`${card} animate-fade-up`}>
        <CardHeader title="Details" />
        <div className="p-5 sm:p-6">
          <ActionForm action={updateDetailsAction} submitLabel="Save details">
            <input type="hidden" name="id" value={product.id} />
            <ProductFields
              d={{ ...product, sizes: opt("Size"), colours: opt("Colour") }}
              categories={categories}
              sizeGuides={sizeGuides}
            />
            <p className="mt-4 rounded-xl bg-canvas px-4 py-3 text-xs text-iron">
              Adding a size or colour creates new variants with 0 stock. Removing one hides its
              variants.
            </p>
          </ActionForm>
        </div>
      </section>

      <section className={card}>
        <CardHeader
          title="Variants"
          description={`${variants.filter((v) => v.isActive).length} active of ${variants.length}`}
        />
        <div className="p-5 sm:p-6">
          <ActionForm action={updateVariantsAction} submitLabel="Save variants">
            <input type="hidden" name="productId" value={product.id} />
            <div className="-mx-5 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-stone">
                    <th className="pr-3 pb-2 font-medium">Variant</th>
                    <th className="pr-3 pb-2 font-medium">SKU</th>
                    <th className="pr-3 pb-2 font-medium">Price ৳</th>
                    <th className="pr-3 pb-2 font-medium">Compare ৳</th>
                    <th className="pr-3 pb-2 font-medium">Stock</th>
                    <th className="pb-2 font-medium">On sale</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line border-t border-line">
                  {variants.map((v) => {
                    const label = Object.values(v.options).join(" / ") || "Default";
                    return (
                      <tr
                        key={v.id}
                        className={`transition-opacity ${v.isActive ? "" : "opacity-50"}`}
                      >
                        <td className="py-2.5 pr-3 font-medium whitespace-nowrap">
                          <input type="hidden" name="variantId" value={v.id} />
                          {label}
                        </td>
                        <td className="py-2.5 pr-3">
                          <input
                            name={`sku_${v.id}`}
                            defaultValue={v.sku}
                            aria-label={`${label} SKU`}
                            className={`${inputSm} min-w-36 font-mono text-xs`}
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <input
                            name={`price_${v.id}`}
                            type="number"
                            min="0"
                            defaultValue={v.price / 100}
                            aria-label={`${label} price`}
                            className={`${inputSm} w-24`}
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <input
                            name={`compareAt_${v.id}`}
                            type="number"
                            min="0"
                            defaultValue={v.compareAtPrice ? v.compareAtPrice / 100 : ""}
                            aria-label={`${label} compare-at price`}
                            className={`${inputSm} w-24`}
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <input type="hidden" name={`stockOrig_${v.id}`} value={v.stock} />
                          <input
                            name={`stock_${v.id}`}
                            type="number"
                            min="0"
                            defaultValue={v.stock}
                            aria-label={`${label} stock`}
                            className={`${inputSm} w-20 ${v.stock <= v.lowStockThreshold ? "!border-oxide/60 !bg-oxide/5" : ""}`}
                          />
                        </td>
                        <td className="py-2.5">
                          <input
                            name={`active_${v.id}`}
                            type="checkbox"
                            defaultChecked={v.isActive}
                            aria-label={`${label} on sale`}
                            className="h-4 w-4 accent-ink"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </ActionForm>
        </div>
      </section>

      <section className={card}>
        <CardHeader title="Images" description={`${product.images.length} images`} />
        <div className="p-5 sm:p-6">
          {product.images.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-3">
              {product.images.map((img) => (
                <div
                  key={img.id}
                  className="relative h-32 w-24 overflow-hidden rounded-xl bg-canvas"
                >
                  <Image
                    src={displayImage(img.url)}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                  {img.colour && (
                    <span className="absolute bottom-1.5 left-1.5 rounded-full bg-surface/90 px-2 py-0.5 text-[10px] font-medium text-ink">
                      {img.colour}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
          <ActionForm action={updateImagesAction} submitLabel="Save images">
            <input type="hidden" name="productId" value={product.id} />
            <Field
              label="Image URLs, in display order"
              hint='One per line. Prefix with a colour to link it, e.g. "Black | https://…"'
            >
              <textarea
                name="images"
                rows={Math.max(3, product.images.length)}
                defaultValue={product.images
                  .map((i) => (i.colour ? `${i.colour} | ${i.url}` : i.url))
                  .join("\n")}
                className={`${inputCls} font-mono text-xs leading-relaxed`}
              />
            </Field>
          </ActionForm>
        </div>
      </section>

      {user.role === "admin" && (
        <section className={`${card} border-oxide/30`}>
          <div className="p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-[15px] font-semibold text-oxide-dark">
              <Trash2 size={18} strokeWidth={1.75} aria-hidden />
              Delete product
            </h2>
            <p className="mt-1 mb-4 text-sm text-stone">
              Products that have been ordered are archived instead, so order history stays intact.
            </p>
            <form action={deleteProductAction} className="flex flex-wrap items-center gap-4">
              <input type="hidden" name="id" value={product.id} />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="confirm" required className="h-4 w-4 accent-oxide" /> I
                understand this cannot be undone
              </label>
              <SubmitButton
                className={`${btnDanger} ${btnSm}`}
                pendingLabel="Deleting…"
                doneLabel={null}
              >
                Delete product
              </SubmitButton>
            </form>
          </div>
        </section>
      )}
    </div>
  );
}
