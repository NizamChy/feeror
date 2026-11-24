import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cachedProduct, cachedProducts } from "@/lib/data";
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

export default async function ProductPage({ params }: PageProps<"/p/[slug]">) {
  const product = await cachedProduct((await params).slug);
  if (!product) notFound();

  const prices = product.variants.map((v) => v.price);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.images.map((i) => i.url),
    sku: product.variants[0]?.sku,
    brand: { "@type": "Brand", name: "Ferror" },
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
      <nav className="mb-6 text-xs text-stone">
        <Link href="/shop" className="hover:text-ink">
          Shop
        </Link>
        {product.category && (
          <>
            {" / "}
            <Link href={`/c/${product.category.slug}`} className="hover:text-ink">
              {product.category.name}
            </Link>
          </>
        )}
      </nav>
      <ProductView
        product={{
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
            ? { name: product.sizeGuide.name, table: product.sizeGuide.table, notes: product.sizeGuide.notes }
            : null,
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </div>
  );
}
