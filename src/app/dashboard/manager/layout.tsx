import { Suspense, type ReactNode } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { ManagerShell } from "@/components/dashboard/ManagerShell";

export default function ManagerDashboardLayout({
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
      <ProtectedRoute allowedRoles={["store_manager"]}>
        <ManagerShell>{children}</ManagerShell>
      </ProtectedRoute>
    </Suspense>
  );
}
