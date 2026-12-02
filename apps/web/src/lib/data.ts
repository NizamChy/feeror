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
