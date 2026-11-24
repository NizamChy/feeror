import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { and, db, desc, eq, ilike, schema, sql } from "@ferror/db";
import { formatPrice } from "@ferror/ui/money";
import { requireRole } from "@/lib/auth";
import { btnPrimary, card, inputCls, PageHeader, td, th } from "@/components/ui";

export const metadata: Metadata = { title: "Products" };

const STATUS = ["active", "draft", "archived"] as const;

export default async function ProductsPage({ searchParams }: PageProps<"/products">) {
  await requireRole("staff");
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
      image: sql<string | null>`(select url from product_images i where i.product_id = ${p.id} order by position limit 1)`,
    })
    .from(p)
    .leftJoin(v, eq(v.productId, p.id))
    .leftJoin(schema.categories, eq(schema.categories.id, p.categoryId))
    .where(and(status ? eq(p.status, status) : undefined, q ? ilike(p.title, `%${q}%`) : undefined))
    .groupBy(p.id, schema.categories.name)
    .orderBy(desc(p.createdAt));

  const tab = (s?: string) =>
    `rounded px-3 py-1.5 text-sm ${status === s ? "bg-ink text-bone" : "border border-line bg-white hover:border-ink"}`;

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="Products"
        description={`${rows.length} products`}
        action={
          <Link href="/products/new" className={btnPrimary}>
            Add product
          </Link>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link href="/products" className={tab(undefined)}>
          All
        </Link>
        {STATUS.map((s) => (
          <Link key={s} href={`/products?status=${s}`} className={`${tab(s)} capitalize`}>
            {s}
          </Link>
        ))}
        <form className="ml-auto w-64">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="Search products" className={inputCls} />
        </form>
      </div>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-sm">
          <thead className="border-b border-line">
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
              <tr key={r.id} className="hover:bg-paper">
                <td className={td}>
                  <Link href={`/products/${r.id}`} className="flex items-center gap-3 hover:underline">
                    <span className="relative h-12 w-10 shrink-0 bg-paper">
                      {r.image && <Image src={r.image} alt="" fill sizes="40px" className="object-cover" />}
                    </span>
                    {r.title}
                  </Link>
                </td>
                <td className={td}>
                  <span
                    className={`rounded px-2 py-0.5 text-xs capitalize ${r.status === "active" ? "bg-emerald-100 text-emerald-900" : r.status === "draft" ? "bg-amber-100 text-amber-900" : "bg-stone/20"}`}
                  >
                    {r.status}
                  </span>
                </td>
                <td className={`${td} text-stone`}>{r.category ?? "—"}</td>
                <td className={td}>{r.variants}</td>
                <td className={`${td} ${r.stock === 0 ? "text-oxide" : ""}`}>{r.stock}</td>
                <td className={`${td} text-right tabular-nums`}>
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
        {rows.length === 0 && <p className="p-12 text-center text-sm text-stone">No products found.</p>}
      </div>
    </div>
  );
}
