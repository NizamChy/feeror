import type { Metadata } from "next";
import { ShopView } from "@/components/shop-view";

export const metadata: Metadata = {
  title: "Shop all",
  description: "Shirts, tees, panjabi, trousers and outerwear from Feeror.",
};

export default function FilteredShopPage({ searchParams }: PageProps<"/shop/filter">) {
  return <ShopView searchParams={searchParams} />;
}
