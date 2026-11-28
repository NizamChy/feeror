"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/wishlist";

export function WishlistButton({
  slug,
  title,
  className = "",
  size = 17,
}: {
  slug: string;
  title: string;
  className?: string;
  size?: number;
}) {
  const { has, toggle } = useWishlist();
  const saved = has(slug);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(slug);
      }}
      className={`grid place-items-center rounded-full bg-surface text-ink shadow-[0_2px_10px_-2px_rgb(0_0_0/0.15)] transition-transform duration-300 hover:scale-110 active:scale-95 ${className}`}
    >
      <Heart
        size={size}
        strokeWidth={1.75}
        className={`transition-colors duration-300 ${saved ? "fill-oxide text-oxide" : ""}`}
      />
    </button>
  );
}
