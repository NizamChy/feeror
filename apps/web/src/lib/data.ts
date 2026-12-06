import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import {
  getCategoryBySlug,
  getProductBySlug,
  listFilterValues,
  listProducts,
  listVisibleCategories,
  type Gender,
  type ProductFilters,
} from "@feeror/core/catalog";
import { buildCategoryTree, flattenCategoryTree, type CategoryNode } from "@feeror/core";
import type { MenuItem, MenuNode } from "@/components/nav-types";
import { photoFor } from "./editorial";

/** Every storefront catalogue read is cached and tagged "catalog"; admin edits refresh it. */
export async function cachedProducts(filters: ProductFilters) {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  return listProducts(filters);
}

export async function cachedProduct(slug: string) {
  "use cache";
  cacheTag("catalog", `product:${slug}`);
  cacheLife("hours");
  return (await getProductBySlug(slug)) ?? null;
}

export async function cachedCategories() {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  return listVisibleCategories();
}

export async function cachedCategory(slug: string) {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  return (await getCategoryBySlug(slug)) ?? null;
}

export async function cachedFilterValues(scope: { categorySlug?: string; gender?: Gender } = {}) {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  return listFilterValues(scope);
}

/**
 * The storefront menu: "New in" plus every visible root category, with its sub-categories
 * (two levels below the root are shown in the mega panel) and two of its newest products.
 */
export async function cachedMenu(): Promise<MenuItem[]> {
  "use cache";
  cacheTag("catalog");
  cacheLife("hours");
  const flat = (await listVisibleCategories()).map((c) => ({
    id: c.id,
    parentId: c.parentId,
    name: c.name,
    slug: c.slug,
    imageUrl: c.imageUrl,
  }));
  const toNode = (n: CategoryNode<(typeof flat)[number]>): MenuNode => ({
    name: n.name,
    slug: n.slug,
    children: n.children.map(toNode),
  });
  const roots = await Promise.all(
    buildCategoryTree(flat).map(async (root): Promise<MenuItem> => {
      const featured = root.children.length
        ? (await listProducts({ categorySlug: root.slug, limit: 2 }))
            .filter((p) => p.image)
            .map((p) => ({ slug: p.slug, title: p.title, image: p.image! }))
        : [];
      return {
        label: root.name,
        href: `/c/${root.slug}`,
        slugs: flattenCategoryTree([root]).map((n) => n.slug),
        groups: root.children.map(toNode),
        image: root.imageUrl ?? photoFor(root.slug),
        featured,
      };
    }),
  );
  return [
    { label: "New in", href: "/shop", slugs: [], groups: [], image: null, featured: [] },
    ...roots,
  ];
}
