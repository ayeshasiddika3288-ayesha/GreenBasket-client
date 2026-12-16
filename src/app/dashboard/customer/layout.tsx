import { Suspense, type ReactNode } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CustomerShell } from "@/components/dashboard/CustomerShell";

export default function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-base-200">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      }
    >
      <ProtectedRoute allowedRoles={["customer"]}>
        <CustomerShell>{children}</CustomerShell>
      </ProtectedRoute>
    </Suspense>
  );
}
