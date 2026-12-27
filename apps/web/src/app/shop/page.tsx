import type { Metadata } from "next";
import { ShopView } from "@/components/shop-view";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Shirts, tees, panjabi, trousers and outerwear from Feeror.",
};

// No searchParams here: filtered URLs are rewritten to ./filter (next.config.ts), so this
// page is served from the CDN without running a function.
export default function ShopPage() {
  return <ShopView />;
}
