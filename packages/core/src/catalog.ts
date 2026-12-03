import { displayImage } from "./demo-photos.ts";
import { and, asc, desc, eq, ilike, inArray, or, sql, db, schema } from "@feeror/db";

const { products, productVariants, categories } = schema;

export type ProductSort = "new" | "price-asc" | "price-desc";
export type Gender = "men" | "women" | "unisex" | "kids";

export type ProductFilters = {
  categorySlug?: string;
  gender?: Gender;
  size?: string;
  colour?: string;
  q?: string;
  sort?: ProductSort;
  limit?: number;
};

export type ProductCard = {
  id: string;
  slug: string;
  title: string;
  image: string | null;
  hoverImage: string | null;
  minPrice: number;
  compareAtPrice: number | null;
  colours: string[];
  inStock: boolean;
};

/** Ids of a visible category and all its visible descendants, or null if the slug is unknown/hidden. */
async function categoryTreeIds(slug: string): Promise<string[] | null> {
  const all = await db.query.categories.findMany({
    where: eq(categories.isVisible, true),
    columns: { id: true, slug: true, parentId: true },
  });
  const root = all.find((c) => c.slug === slug);
  if (!root) return null;
  const ids = [root.id];
  for (let i = 0; i < ids.length; i++) {
    for (const c of all) if (c.parentId === ids[i] && !ids.includes(c.id)) ids.push(c.id);
  }
  return ids;
}

/** Storefront listing: active products only, with price range and stock summary. */
export async function listProducts(filters: ProductFilters = {}): Promise<ProductCard[]> {
  const where = [eq(products.status, "active")];

  if (filters.categorySlug) {
    const ids = await categoryTreeIds(filters.categorySlug);
    if (!ids) return [];
    where.push(inArray(products.categoryId, ids));
  }
  if (filters.gender) {
    where.push(or(eq(products.gender, filters.gender), eq(products.gender, "unisex"))!);
  }
  if (filters.q) {
    const term = `%${filters.q.trim().slice(0, 60)}%`;
    where.push(or(ilike(products.title, term), ilike(products.description, term))!);
  }
  const variantFilter = [eq(productVariants.isActive, true)];
  if (filters.size) variantFilter.push(sql`${productVariants.options}->>'Size' = ${filters.size}`);
  if (filters.colour)
    variantFilter.push(sql`${productVariants.options}->>'Colour' = ${filters.colour}`);

  const minPrice = sql<number>`min(${productVariants.price})`.mapWith(Number);
  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      title: products.title,
      createdAt: products.createdAt,
      minPrice,
      // Compare-at price of the cheapest variant, so a card never pairs one variant's price
      // with another variant's (higher) compare-at price.
      compareAtPrice: sql<
        number | null
      >`(array_agg(${productVariants.compareAtPrice} order by ${productVariants.price} asc))[1]`,
      stock: sql<number>`sum(${productVariants.stock})`.mapWith(Number),
      colours: sql<
        string[]
      >`coalesce(array_agg(distinct ${productVariants.options}->>'Colour') filter (where ${productVariants.options} ? 'Colour'), '{}')`,
    })
    .from(products)
    .innerJoin(productVariants, and(eq(productVariants.productId, products.id), ...variantFilter))
    .where(and(...where))
    .groupBy(products.id)
    .orderBy(
      filters.sort === "price-asc"
        ? asc(minPrice)
        : filters.sort === "price-desc"
          ? desc(minPrice)
          : desc(products.createdAt),
    )
    .limit(filters.limit ?? 48);

  const images = rows.length
    ? await db.query.productImages.findMany({
        where: (img, { inArray }) =>
          inArray(
            img.productId,
            rows.map((r) => r.id),
          ),
        orderBy: (img, { asc }) => [asc(img.position)],
      })
    : [];

  return rows.map((r) => {
    const imgs = images.filter((i) => i.productId === r.id);
    return {
      id: r.id,
      slug: r.slug,
      title: r.title,
      image: displayImage(imgs[0]?.url),
      hoverImage: displayImage(imgs[1]?.url),
      minPrice: r.minPrice,
      compareAtPrice:
        r.compareAtPrice && Number(r.compareAtPrice) > r.minPrice ? Number(r.compareAtPrice) : null,
      colours: (r.colours ?? []).filter(Boolean),
      inStock: r.stock > 0,
    };
  });
}

export async function getProductBySlug(slug: string) {
  const product = await db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.status, "active")),
    with: {
      category: true,
      sizeGuide: true,
      options: { orderBy: (o, { asc }) => [asc(o.position)] },
      variants: {
        where: (v, { eq }) => eq(v.isActive, true),
        orderBy: (v, { asc }) => [asc(v.createdAt)],
      },
      images: { orderBy: (i, { asc }) => [asc(i.position)] },
    },
  });
  return (
    product && {
      ...product,
      images: product.images.map((i) => ({ ...i, url: displayImage(i.url) })),
    }
  );
}

export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProductBySlug>>>;

export async function listVisibleCategories() {
  return db.query.categories.findMany({
    where: eq(categories.isVisible, true),
    orderBy: [asc(categories.sortOrder), asc(categories.name)],
  });
}

export async function getCategoryBySlug(slug: string) {
  return db.query.categories.findFirst({
    where: and(eq(categories.slug, slug), eq(categories.isVisible, true)),
  });
}

/** Distinct sizes and colours on active products, scoped to a category or department (for filters). */
export async function listFilterValues(scope: { categorySlug?: string; gender?: Gender } = {}) {
  const where = [eq(products.status, "active"), eq(productVariants.isActive, true)];
  if (scope.categorySlug) {
    const ids = await categoryTreeIds(scope.categorySlug);
    if (!ids) return { sizes: [], colours: [] };
    where.push(inArray(products.categoryId, ids));
  }
  if (scope.gender)
    where.push(or(eq(products.gender, scope.gender), eq(products.gender, "unisex"))!);
  const rows = await db
    .select({
      size: sql<string | null>`${productVariants.options}->>'Size'`,
      colour: sql<string | null>`${productVariants.options}->>'Colour'`,
    })
    .from(productVariants)
    .innerJoin(products, eq(products.id, productVariants.productId))
    .where(and(...where));
  const order = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];
  const sizes = [...new Set(rows.map((r) => r.size).filter((s): s is string => !!s))].sort(
    (a, b) =>
      (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99) ||
      a.localeCompare(b, "en", { numeric: true }),
  );
  const colours = [...new Set(rows.map((r) => r.colour).filter((c): c is string => !!c))].sort();
  return { sizes, colours };
}

/** Variants for the cart, with their product title and images (to pick the line's colour). */
export async function getCartVariants(variantIds: string[]) {
  if (variantIds.length === 0) return [];
  const variants = await db.query.productVariants.findMany({
    where: inArray(productVariants.id, variantIds),
    with: {
      product: {
        columns: { id: true, title: true, slug: true, status: true },
        with: { images: { orderBy: (i, { asc }) => [asc(i.position)] } },
      },
    },
  });
  return variants
    .filter((v) => v.isActive && v.product.status === "active")
    .map((v) => ({
      ...v,
      product: {
        ...v.product,
        images: v.product.images.map((i) => ({ ...i, url: displayImage(i.url) })),
      },
    }));
}
