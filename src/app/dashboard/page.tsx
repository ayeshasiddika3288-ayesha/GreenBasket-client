"use client";

import { ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { useAuth } from "@/providers/AuthProvider";
import { formatRoleLabel } from "@/utilities/auth";

function DashboardFoundationContent() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user?.role === "admin") {
      router.replace("/dashboard/admin");
    } else if (user?.role === "store_manager") {
      router.replace("/dashboard/manager");
    } else if (user?.role === "customer") {
      router.replace("/dashboard/customer");
    }
  }, [user, router]);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
      <div className="card border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body gap-4 p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-2xl font-bold">
                Protected Session Foundation
              </h1>
              <p className="text-sm text-base-content/70">
                Role-specific dashboard modules will be built in upcoming phases.
              </p>
            </div>
          </div>

          {user && (
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-base-300 bg-base-200 p-4 text-sm sm:grid-cols-2">
              <div>
                <span className="text-base-content/60">Name:</span>{" "}
                <span className="font-semibold">{user.name}</span>
              </div>
              <div>
                <span className="text-base-content/60">Email:</span>{" "}
                <span className="font-semibold">{user.email}</span>
              </div>
              <div>
                <span className="text-base-content/60">Role:</span>{" "}
                <span className="badge badge-primary badge-soft badge-sm font-semibold">
                  {formatRoleLabel(user.role)}
                </span>
              </div>
              <div>
                <span className="text-base-content/60">Status:</span>{" "}
                <span className="badge badge-success badge-soft badge-sm font-semibold capitalize">
                  {user.status}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function DashboardFoundationPage() {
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
        <ProtectedRoute>
          <DashboardFoundationContent />
        </ProtectedRoute>
      </Suspense>
      <Footer />
    </div>
  );
}
