import type { Metadata } from "next";
import { CategoryShowcase } from "@/components/home/CategoryShowcase";
import { FeaturedProductsSection } from "@/components/home/FeaturedProductsSection";
import { HeroSlider } from "@/components/home/HeroSlider";
import { SpecialOffersSection } from "@/components/home/SpecialOffersSection";
import { StoreShowcase } from "@/components/home/StoreShowcase";
import { WhyChooseSection } from "@/components/home/WhyChooseSection";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "GreenBasket – Fresh Groceries & Local Store Delivery",
  description:
    "Browse local grocery stores, compare prices and special offers, and order fresh groceries online with GreenBasket.",
};

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-base-200 text-base-content">
      <Navbar />
      <main className="flex-1">
        <HeroSlider />
        <CategoryShowcase />
        <FeaturedProductsSection />
        <SpecialOffersSection />
        <WhyChooseSection />
        <StoreShowcase />
      </main>
      <Footer />
    </div>
  );
}
