"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import type { ProductCard as Card } from "@feeror/core/catalog";
import { ProductCard } from "@/components/product-card";
import { useWishlist, useWishlistReady } from "@/lib/wishlist";

export function WishlistGrid({ products, complete }: { products: Card[]; complete: boolean }) {
  const { list, prune } = useWishlist();
  const ready = useWishlistReady();
  const saved = list
    .map((slug) => products.find((p) => p.slug === slug))
    .filter((p): p is Card => !!p);

  // Drop saved slugs whose product is gone, so the header count matches what is shown.
  // Only safe when `products` is the full active catalogue.
  useEffect(() => {
    if (complete) prune(new Set(products.map((p) => p.slug)));
  }, [complete, products, prune]);

  if (!ready) {
    return (
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4" aria-busy>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i}>
            <div className="aspect-[4/5] animate-pulse rounded-2xl bg-surface" />
            <div className="mt-4 h-4 w-2/3 animate-pulse rounded-full bg-mist" />
          </div>
        ))}
      </div>
    );
  }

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
