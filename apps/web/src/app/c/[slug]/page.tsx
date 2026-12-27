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

// No searchParams here: filtered URLs are rewritten to ./filter (next.config.ts), so this
// page is served from the CDN without running a function.
export default function CategoryPage({ params }: PageProps<"/c/[slug]">) {
  return <CategoryView params={params} />;
}
