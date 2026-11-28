import { ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ProductCard as Card } from "@ferror/core/catalog";
import { Price } from "./price";
import { WishlistButton } from "./wishlist-button";

const SWATCH: Record<string, string> = {
  White: "#F7F6F2",
  Bone: "#E6DFD0",
  Sand: "#D8C7A6",
  Sky: "#A9C1D9",
  Navy: "#1F2B44",
  Black: "#151515",
  Iron: "#2B2D2F",
  Charcoal: "#3A3B3D",
  Stone: "#8A857C",
  Khaki: "#B49F78",
  Olive: "#5B5E3A",
  Oxide: "#A4442A",
  Maroon: "#5E1F24",
  Indigo: "#2F3A6B",
  Gold: "#B8955A",
};

export function swatchColour(name: string): string {
  return SWATCH[name] ?? "#bbb";
}

export function ProductCard({ product, priority }: { product: Card; priority?: boolean }) {
  const onSale =
    product.inStock && !!product.compareAtPrice && product.compareAtPrice > product.minPrice;
  const off = onSale ? Math.round((1 - product.minPrice / product.compareAtPrice!) * 100) : 0;
  return (
    <article className="group relative">
      <Link href={`/p/${product.slug}`} className="block" aria-label={product.title}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface">
          {product.image && (
            <Image
              src={product.image}
              alt={product.title}
              fill
              sizes="(min-width: 1024px) 22vw, 45vw"
              priority={priority}
              className={`object-contain p-[6%] transition duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04] ${
                product.hoverImage ? "group-hover:opacity-0" : ""
              }`}
            />
          )}
          {product.hoverImage && (
            <Image
              src={product.hoverImage}
              alt=""
              fill
              sizes="(min-width: 1024px) 22vw, 45vw"
              className="object-cover opacity-0 transition duration-700 group-hover:opacity-100"
            />
          )}
          {!product.inStock && (
            <span className="absolute top-3 left-3 rounded-full bg-ink/80 px-3 py-1 text-xs font-semibold text-surface">
              Sold out
            </span>
          )}
          {onSale && (
            <span className="absolute top-3 left-3 rounded-full bg-oxide px-3 py-1 text-xs font-semibold text-surface">
              −{off}%
            </span>
          )}
        </div>
      </Link>
      <WishlistButton
        slug={product.slug}
        title={product.title}
        className="absolute top-3 right-3 h-9 w-9"
      />

      <div className="mt-3.5 px-0.5">
        <Link
          href={`/p/${product.slug}`}
          className="font-display text-[17px] leading-snug hover:underline"
        >
          {product.title}
        </Link>
        <div className="mt-2 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <Price
              amount={product.minPrice}
              compareAt={product.compareAtPrice}
              className="text-[15px] font-semibold"
            />
            <div className="mt-2 flex gap-1.5">
              {product.colours.map((c) => (
                <span
                  key={c}
                  title={c}
                  className="h-4 w-4 rounded-full border border-black/10 ring-1 ring-surface"
                  style={{ background: swatchColour(c) }}
                />
              ))}
            </div>
          </div>
          {product.inStock ? (
            <Link
              href={`/p/${product.slug}`}
              aria-label={`Choose a size for ${product.title}`}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-surface transition-colors hover:bg-oxide"
            >
              <ShoppingBag size={17} strokeWidth={1.75} />
            </Link>
          ) : (
            <span className="shrink-0 rounded-xl bg-mist px-3 py-2.5 text-xs font-medium text-stone">
              Unavailable
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
