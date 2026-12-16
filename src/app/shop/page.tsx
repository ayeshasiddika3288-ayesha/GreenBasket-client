import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ShopMarketplace } from "@/components/shop/ShopMarketplace";
import { ProductCardSkeleton } from "@/components/ui/StateFeedback";

export const metadata: Metadata = {
  title: "Shop Groceries | GreenBasket",
  description:
    "Browse all available groceries with category, store, price range, availability filters, and sorting.",
};

export default function ShopPage() {
  return (
    <div className="min-h-screen flex flex-col bg-base-200 text-base-content">
      <Navbar />
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          </div>
        }
      >
        <ShopMarketplace />
      </Suspense>
      <Footer />
    </div>
  );
}
