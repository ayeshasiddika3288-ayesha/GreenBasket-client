import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentResultView } from "@/components/payment/PaymentResultView";

export const metadata: Metadata = {
  title: "Payment Verification | GreenBasket",
};

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-base-200">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      }
    >
      <PaymentResultView expectedOutcome="success" />
    </Suspense>
  );
}
