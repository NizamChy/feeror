import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBanner } from "@/components/page-banner";
import { GridSkeleton, ProductGrid } from "@/components/product-grid";
import { cachedProducts } from "@/lib/data";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Shirts, tees, panjabi, trousers and outerwear from Ferror.",
};

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const rail = (await cachedProducts({ sort: "new", limit: 10 }))
    .map((p) => p.image)
    .filter((i): i is string => !!i)
    .filter((_, i) => i % 2 === 0);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <PageBanner
        title="New collection"
        body="Effortless pieces, made for every day of the year."
        rail={rail}
      />
      <div className="mt-12">
        <Suspense fallback={<GridSkeleton />}>
          <ProductGrid basePath="/shop" searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
