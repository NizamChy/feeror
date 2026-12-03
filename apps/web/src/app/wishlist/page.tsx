import type { Metadata } from "next";
import { cachedProducts } from "@/lib/data";
import { WishlistGrid } from "./wishlist-grid";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default async function WishlistPage() {
  const LIMIT = 500;
  const products = await cachedProducts({ limit: LIMIT });
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
      <h1 className="font-display text-[clamp(2.4rem,5vw,3.6rem)] leading-none">Wishlist</h1>
      <p className="mt-3 mb-10 text-stone">
        Saved on this device. Tap the heart on any product to add it here.
      </p>
      <WishlistGrid products={products} complete={products.length < LIMIT} />
    </div>
  );
}
