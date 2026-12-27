import type { Metadata } from "next";
import { CategoryView } from "@/components/category-view";
import { cachedCategories, cachedCategory } from "@/lib/data";

export async function generateStaticParams() {
  return (await cachedCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/c/[slug]">): Promise<Metadata> {
  const category = await cachedCategory((await params).slug);
  return category
    ? {
        title: category.name,
        description: category.description ?? `Shop ${category.name} at Feeror.`,
      }
    : {};
}

export default function FilteredCategoryPage({
  params,
  searchParams,
}: PageProps<"/c/[slug]/filter">) {
  return <CategoryView params={params} searchParams={searchParams} />;
}
