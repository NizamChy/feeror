import Image from "next/image";
import Link from "next/link";
import type { ProductCard as Card } from "@ferror/core/catalog";
import { Price } from "./price";

const SWATCH: Record<string, string> = {
  White: "#F7F6F2", Bone: "#E6DFD0", Sand: "#D8C7A6", Sky: "#A9C1D9", Navy: "#1F2B44",
  Black: "#151515", Iron: "#2B2D2F", Charcoal: "#3A3B3D", Stone: "#8A857C", Khaki: "#B49F78",
  Olive: "#5B5E3A", Oxide: "#A4442A", Maroon: "#5E1F24", Indigo: "#2F3A6B", Gold: "#B8955A",
};

export function swatchColour(name: string): string {
  return SWATCH[name] ?? "#bbb";
}

export function ProductCard({ product, priority }: { product: Card; priority?: boolean }) {
  return (
    <Link href={`/p/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-paper">
        {product.image && (
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            priority={priority}
            className="object-cover transition duration-500 group-hover:opacity-0"
          />
        )}
        {product.hoverImage && (
          <Image
            src={product.hoverImage}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover opacity-0 transition duration-500 group-hover:opacity-100"
          />
        )}
        {!product.inStock && (
          <span className="absolute top-3 left-3 bg-bone px-2 py-1 text-[10px] tracking-widest uppercase">
            Sold out
          </span>
        )}
        {product.inStock && product.compareAtPrice && product.compareAtPrice > product.minPrice && (
          <span className="absolute top-3 left-3 bg-oxide px-2 py-1 text-[10px] tracking-widest text-bone uppercase">
            Sale
          </span>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-sm group-hover:underline">{product.title}</p>
          <div className="mt-1.5 flex gap-1.5">
            {product.colours.map((c) => (
              <span
                key={c}
                title={c}
                className="h-2.5 w-2.5 rounded-full border border-black/15"
                style={{ background: swatchColour(c) }}
              />
            ))}
          </div>
        </div>
        <Price amount={product.minPrice} compareAt={product.compareAtPrice} className="text-sm" />
      </div>
    </Link>
  );
}
