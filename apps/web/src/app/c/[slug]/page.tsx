import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { categoryAncestry } from "@feeror/core";
import { PageBanner } from "@/components/page-banner";
import { GridSkeleton, ProductGrid } from "@/components/product-grid";
import { cachedCategories, cachedCategory } from "@/lib/data";
import { photoFor } from "@/lib/editorial";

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

export default function CategoryPage({ params, searchParams }: PageProps<"/c/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
          <div className="h-[260px] animate-pulse rounded-[28px] bg-mist md:h-[330px]" />
        </div>
      }
    >
      <CategoryContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CategoryContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: PageProps<"/c/[slug]">["searchParams"];
}) {
  const { slug } = await params;
  const [category, categories] = await Promise.all([cachedCategory(slug), cachedCategories()]);
  if (!category) notFound();

  // Chips: this category's sub-categories; on a leaf, its siblings (so shoppers can hop
  // across, e.g. Men › Shirts → Men › Panjabi). Top-level leaves list the other roots.
  const trail = categoryAncestry(categories, category.id);
  const children = categories.filter((c) => c.parentId === category.id);
  const parent = trail.at(-2);
  const chips = children.length
    ? children
    : categories.filter((c) => c.parentId === (parent?.id ?? null));
  const allHref = children.length ? `/c/${slug}` : parent ? `/c/${parent.slug}` : "/shop";
  const allLabel = children.length ? `All ${category.name}` : parent ? `All ${parent.name}` : "All";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      {trail.length > 1 && (
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-stone">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-ink">
                Home
              </Link>
            </li>
            {trail.map((c) => (
              <li key={c.id} className="flex items-center gap-1.5">
                <span aria-hidden>/</span>
                {c.id === category.id ? (
                  <span aria-current="page" className="text-ink">
                    {c.name}
                  </span>
                ) : (
                  <Link href={`/c/${c.slug}`} className="hover:text-ink">
                    {c.name}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <PageBanner
        title={category.name}
        body={
          category.description ??
          `Every ${category.name.toLowerCase()} piece we make, in one place.`
        }
        image={category.imageUrl ?? photoFor(trail[0]?.slug ?? slug)}
      />
      {chips.length > 1 && (
        <nav
          aria-label="Categories"
          className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0"
        >
          <Link href={allHref} className="chip shrink-0" data-active={allHref === `/c/${slug}`}>
            {allLabel}
          </Link>
          {chips.map((c) => (
            <Link
              key={c.id}
              href={`/c/${c.slug}`}
              className="chip shrink-0"
              data-active={c.slug === slug}
            >
              {c.name}
            </Link>
          ))}
        </nav>
      )}
      <div className="mt-10">
        <Suspense fallback={<GridSkeleton />}>
          <ProductGrid basePath={`/c/${slug}`} categorySlug={slug} searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
