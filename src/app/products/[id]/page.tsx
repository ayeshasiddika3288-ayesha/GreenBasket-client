import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ProductDetailsView } from "@/components/marketplace/ProductDetailsView";

export const metadata: Metadata = {
  title: "Product Details | GreenBasket",
  description:
    "View grocery product pricing, discounts, stock availability, and store details on GreenBasket.",
};

async function ProductDetailsLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductDetailsView productId={id} />;
}

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-base-200 text-base-content">
      <Navbar />
      <Suspense
        fallback={
          <div className="flex flex-1 items-center justify-center">
            <span className="loading loading-spinner loading-lg text-primary" />
          </div>
        }
      >
        <ProductDetailsLoader params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
