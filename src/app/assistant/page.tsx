import type { Metadata } from "next";
import { Suspense } from "react";
import { GroceryAssistantView } from "@/components/assistant/GroceryAssistantView";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";

export const metadata: Metadata = {
  title: "AI Grocery Assistant | GreenBasket",
  description:
    "Ask grocery questions, build weekly shopping lists, and discover verified GreenBasket products powered by Gemini AI.",
};

export default function AssistantPage() {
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
        <GroceryAssistantView />
      </Suspense>
      <Footer />
    </div>
  );
}
