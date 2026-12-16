import { Suspense, type ReactNode } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AdminShell } from "@/components/dashboard/AdminShell";

export default function AdminDashboardLayout({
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
      <ProtectedRoute allowedRoles={["admin"]}>
        <AdminShell>{children}</AdminShell>
      </ProtectedRoute>
    </Suspense>
  );
}
