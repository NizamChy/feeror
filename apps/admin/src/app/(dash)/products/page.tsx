import type { Metadata } from "next";
import Image from "next/image";
import { displayImage } from "@feeror/core/demo-photos";
import Link from "next/link";
import { and, db, desc, eq, ilike, schema, sql } from "@feeror/db";
import { formatPrice } from "@feeror/ui/money";
import { requireRole } from "@/lib/auth";
import { ImageOff, Plus, Shirt } from "lucide-react";
import {
  btnPrimary,
  btnSecondary,
  btnSm,
  EmptyState,
  PageHeader,
  ProductStatusBadge,
  SearchForm,
  tableWrap,
  td,
  th,
  tr,
} from "@/components/ui";

export const metadata: Metadata = { title: "Products" };

const STATUS = ["active", "draft", "archived"] as const;

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  const user = await requireRole("staff");
  // Staff can view the catalogue and manage stock, but editing products needs a manager.
  const canEdit = user.role !== "staff";
  const sp = await searchParams;
  const status = STATUS.find((s) => s === sp.status);
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";

  const p = schema.products;
  const v = schema.productVariants;
  const rows = await db
    .select({
      id: p.id,
      title: p.title,
      slug: p.slug,
      status: p.status,
      category: schema.categories.name,
      minPrice: sql<number>`min(${v.price}) filter (where ${v.isActive})`.mapWith(Number),
      maxPrice: sql<number>`max(${v.price}) filter (where ${v.isActive})`.mapWith(Number),
      stock: sql<number>`coalesce(sum(${v.stock}) filter (where ${v.isActive}), 0)`.mapWith(Number),
      variants: sql<number>`count(${v.id}) filter (where ${v.isActive})`.mapWith(Number),
      image: sql<
        string | null
      >`(select url from product_images i where i.product_id = ${p.id} order by position limit 1)`,
    })
    .from(p)
    .leftJoin(v, eq(v.productId, p.id))
    .leftJoin(schema.categories, eq(schema.categories.id, p.categoryId))
    .where(and(status ? eq(p.status, status) : undefined, q ? ilike(p.title, `%${q}%`) : undefined))
    .groupBy(p.id, schema.categories.name)
    .orderBy(desc(p.createdAt));

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Products"
        description={`${rows.length} products`}
        action={
          canEdit ? (
            <Link href="/products/new" className={btnPrimary}>
              <Plus size={18} strokeWidth={1.75} aria-hidden />
              Add product
            </Link>
          ) : undefined
        }
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <nav aria-label="Filter by status" className="flex flex-wrap gap-2">
          <Link
            href="/products"
            className="chip"
            data-active={status === undefined}
            aria-current={status === undefined ? "page" : undefined}
          >
            All
          </Link>
          {STATUS.map((s) => (
            <Link
              key={s}
              href={`/products?status=${s}`}
              className="chip capitalize"
              data-active={status === s}
              aria-current={status === s ? "page" : undefined}
            >
              {s}
            </Link>
          ))}
        </nav>
        <SearchForm
          label="Search products"
          placeholder="Search products"
          defaultValue={q}
          keep={{ status }}
          className="sm:ml-auto"
        />
      </div>
      <div className={tableWrap}>
        {rows.length === 0 ? (
          <EmptyState
            icon={Shirt}
            title="No products found"
            description={
              q || status
                ? "Try a different search or filter."
                : "Add your first product to start selling."
            }
            action={
              q || status ? (
                <Link href="/products" className={`${btnSecondary} ${btnSm}`}>
                  Clear filters
                </Link>
              ) : canEdit ? (
                <Link href="/products/new" className={`${btnPrimary} ${btnSm}`}>
                  Add product
                </Link>
              ) : undefined
            }
          />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className={th}>Product</th>
                <th className={th}>Status</th>
                <th className={th}>Category</th>
                <th className={th}>Variants</th>
                <th className={th}>Stock</th>
                <th className={`${th} text-right`}>Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className={tr}>
                  <td className={td}>
                    <Link
                      href={
                        canEdit
                          ? `/products/${r.id}`
                          : `/inventory?q=${encodeURIComponent(r.title)}`
                      }
                      className="group flex min-w-56 items-center gap-3"
                    >
                      <span className="relative grid h-14 w-11 shrink-0 place-items-center overflow-hidden rounded-lg bg-canvas text-stone">
                        {r.image ? (
                          <Image
                            src={displayImage(r.image)}
                            alt=""
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        ) : (
                          <ImageOff size={16} strokeWidth={1.75} aria-hidden />
                        )}
                      </span>
                      <span className="font-medium group-hover:underline">{r.title}</span>
                    </Link>
                  </td>
                  <td className={td}>
                    <ProductStatusBadge status={r.status} />
                  </td>
                  <td className={`${td} text-stone`}>{r.category ?? "—"}</td>
                  <td className={`${td} tabular-nums`}>{r.variants}</td>
                  <td className={td}>
                    {r.stock === 0 ? (
                      <span className="rounded-full bg-oxide/10 px-2.5 py-1 text-xs font-medium text-oxide-dark">
                        Out of stock
                      </span>
                    ) : (
                      <span className="tabular-nums">{r.stock}</span>
                    )}
                  </td>
                  <td className={`${td} text-right whitespace-nowrap tabular-nums`}>
                    {r.minPrice
                      ? r.minPrice === r.maxPrice
                        ? formatPrice(r.minPrice)
                        : `${formatPrice(r.minPrice)} – ${formatPrice(r.maxPrice)}`
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
