import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { categoryAncestry } from "@feeror/core";
import { cachedCategories, cachedProduct, cachedProducts } from "@/lib/data";
import { ProductView } from "./product-view";

export async function generateStaticParams() {
  return (await cachedProducts({ limit: 200 })).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const product = await cachedProduct((await params).slug);
  if (!product) return {};
  return {
    title: product.seoTitle ?? product.title,
    description: product.seoDescription ?? product.description ?? undefined,
    openGraph: { images: product.images[0] ? [{ url: product.images[0].url }] : [] },
  };
}

export default function ProductPage({ params }: PageProps<"/p/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
      <div className="aspect-[4/5] animate-pulse bg-mist" />
      <div className="space-y-4 pt-4">
        <div className="h-12 w-3/4 animate-pulse rounded-full bg-mist" />
        <div className="h-7 w-1/3 animate-pulse rounded-full bg-mist" />
        <div className="h-24 animate-pulse rounded-2xl bg-mist" />
      </div>
    </div>
  );
}

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  const product = await cachedProduct((await params).slug);
  if (!product) notFound();

  const [sameCategory, newest, categories] = await Promise.all([
    cachedProducts({ categorySlug: product.category?.slug, limit: 5 }),
    cachedProducts({ sort: "new", limit: 8 }),
    cachedCategories(),
  ]);
  const trail = categoryAncestry(categories, product.category?.id);
  const related = [...sameCategory, ...newest]
    .filter((p, i, all) => p.slug !== product.slug && all.findIndex((q) => q.id === p.id) === i)
    .slice(0, 4);
  const prices = product.variants.map((v) => v.price);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((i) => i.url),
    sku: product.variants[0]?.sku,
    brand: { "@type": "Brand", name: "Feeror" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "BDT",
      lowPrice: Math.min(...prices) / 100,
      highPrice: Math.max(...prices) / 100,
      availability: product.variants.some((v) => v.stock > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-stone">
        <ol className="flex flex-wrap items-center gap-1.5">
          {[
            { name: "Home", href: "/" },
            ...trail.map((c) => ({ name: c.name, href: `/c/${c.slug}` })),
          ].map((c) => (
            <li key={c.href} className="flex items-center gap-1.5">
              <Link href={c.href} className="hover:text-ink">
                {c.name}
              </Link>
              <span aria-hidden>/</span>
            </li>
          ))}
          <li aria-current="page" className="line-clamp-1 text-ink">
            {product.title}
          </li>
        </ol>
      </nav>
      <ProductView
        product={{
          slug: product.slug,
          title: product.title,
          description: product.description,
          fabric: product.fabric,
          care: product.care,
          fitNote: product.fitNote,
          options: product.options.map((o) => ({ name: o.name, values: o.values })),
          variants: product.variants.map((v) => ({
            id: v.id,
            options: v.options,
            price: v.price,
            compareAtPrice: v.compareAtPrice,
            stock: v.stock,
          })),
          images: product.images.map((i) => ({ url: i.url, alt: i.alt, colour: i.colour })),
          sizeGuide: product.sizeGuide
            ? {
                name: product.sizeGuide.name,
                table: product.sizeGuide.table,
                notes: product.sizeGuide.notes,
              }
            : null,
        }}
      />
      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-8 font-display text-[clamp(2rem,4vw,3rem)] leading-none">
            You may also like
          </h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </div>
  );
}
