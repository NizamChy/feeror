import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GridSkeleton, ProductGrid } from "@/components/product-grid";
import { cachedCategories, cachedCategory } from "@/lib/data";

export async function generateStaticParams() {
  return (await cachedCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/c/[slug]">): Promise<Metadata> {
  const category = await cachedCategory((await params).slug);
  return category
    ? { title: category.name, description: category.description ?? `Shop ${category.name} at Ferror.` }
    : {};
}

export default async function CategoryPage({ params, searchParams }: PageProps<"/c/[slug]">) {
  const { slug } = await params;
  const category = await cachedCategory(slug);
  if (!category) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
      <h1 className="font-display text-4xl md:text-5xl">{category.name}</h1>
      {category.description && <p className="mt-3 max-w-xl text-iron">{category.description}</p>}
      <div className="mt-10">
        <Suspense fallback={<GridSkeleton />}>
          <ProductGrid basePath={`/c/${slug}`} categorySlug={slug} searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
