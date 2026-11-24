import type { Metadata } from "next";
import { Suspense } from "react";
import { GridSkeleton, ProductGrid } from "@/components/product-grid";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Shirts, tees, panjabi, trousers and outerwear from Ferror.",
};

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
      <h1 className="mb-10 font-display text-4xl md:text-5xl">Shop all</h1>
      <Suspense fallback={<GridSkeleton />}>
        <ProductGrid basePath="/shop" searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
