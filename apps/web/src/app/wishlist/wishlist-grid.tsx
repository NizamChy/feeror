"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import type { ProductCard as Card } from "@ferror/core/catalog";
import { ProductCard } from "@/components/product-card";
import { useWishlist } from "@/lib/wishlist";

export function WishlistGrid({ products }: { products: Card[] }) {
  const { list } = useWishlist();
  const saved = list
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is Card => !!p);

  if (saved.length === 0) {
    return (
      <div className="rounded-[28px] bg-surface px-6 py-20 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-canvas">
          <Heart size={26} strokeWidth={1.5} />
        </span>
        <p className="mt-5 font-display text-3xl">Nothing saved yet</p>
        <p className="mt-2 text-stone">Save pieces you like and come back to them later.</p>
        <Link href="/shop" className="btn btn-dark mt-7">
          Browse the shop
        </Link>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
      {saved.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
