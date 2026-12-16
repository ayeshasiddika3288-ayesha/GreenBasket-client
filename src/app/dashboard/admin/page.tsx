"use client";

import {
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  RefreshCw,
  ShoppingBag,
  Store,
  UserCheck,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { fetchAdminOverview } from "@/services/adminService";
import { ApiClientError } from "@/services/apiClient";
import type { AdminOverviewData } from "@/types/admin";
import { formatPrice } from "@/utilities/format";

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const res = await fetchAdminOverview();
        if (active) {
          setData(res.data ?? null);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load Admin overview statistics."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [reloadTick]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="card border border-base-300 bg-base-100 p-5"
            >
              <div className="skeleton h-4 w-28" />
              <div className="skeleton mt-3 h-8 w-20" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="skeleton h-80 w-full rounded-3xl" />
          <div className="skeleton h-80 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Admin overview unavailable"
        message={error || "Could not load overview metrics."}
        onRetry={retry}
      />
    );
  }

  const { metrics, charts, modules } = data;

  const kpiCards = [
    {
      label: "Total Customers",
      value: metrics.totalCustomers.toLocaleString(),
      sub: "Registered customer accounts",
      icon: Users,
      pending: false,
    },
    {
      label: "Total Store Managers",
      value: metrics.totalStoreManagers.toLocaleString(),
      sub: "Across all statuses",
      icon: UserCheck,
      pending: false,
    },
    {
      label: "Total Stores",
      value: metrics.totalStores.toLocaleString(),
      sub: `${metrics.activeStores} active • ${metrics.inactiveStores} inactive`,
      icon: Store,
      pending: false,
    },
    {
      label: "Total Products",
      value: metrics.totalProducts.toLocaleString(),
      sub: `${metrics.availableProducts} currently in stock`,
      icon: Package,
      pending: false,
    },
    {
      label: "Total Orders",
      value:
        modules.ordersReady && metrics.totalOrders !== null
          ? metrics.totalOrders.toLocaleString()
          : "Pending Module",
      sub: modules.ordersReady
        ? "All customer orders"
        : "Connected in Orders phase",
      icon: ShoppingBag,
      pending: !modules.ordersReady,
    },
    {
      label: "Pending Orders",
      value:
        modules.ordersReady && metrics.pendingOrders !== null
          ? metrics.pendingOrders.toLocaleString()
          : "Pending Module",
      sub: modules.ordersReady
        ? "Awaiting store confirmation"
        : "Connected in Orders phase",
      icon: Clock,
      pending: !modules.ordersReady,
    },
    {
      label: "Delivered Orders",
      value:
        modules.ordersReady && metrics.deliveredOrders !== null
          ? metrics.deliveredOrders.toLocaleString()
          : "Pending Module",
      sub: modules.ordersReady
        ? "Completed deliveries"
        : "Connected in Orders phase",
      icon: CheckCircle2,
      pending: !modules.ordersReady,
    },
    {
      label: "Total Revenue",
      value:
        modules.paymentsReady && metrics.totalRevenue !== null
          ? formatPrice(metrics.totalRevenue)
          : "Pending Module",
      sub: modules.paymentsReady
        ? "From successful payments only"
        : "Connected in Payments phase",
      icon: DollarSign,
      pending: !modules.paymentsReady,
    },
  ];

  const hasCategoryData = charts.productsByCategory.length > 0;
  const hasManagerOrStoreData =
    charts.storeManagerStatus.some((item) => item.count > 0) ||
    charts.storeStatus.some((item) => item.count > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Platform Overview
          </h1>
          <p className="text-sm text-base-content/70">
            Live metrics aggregated directly from MongoDB collections.
          </p>
        </div>
        <button
          type="button"
          onClick={retry}
          className="btn btn-outline btn-sm gap-2 border-base-300 bg-base-100"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh Stats
        </button>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="card border border-base-300 bg-base-100 p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-base-content/60">
                    {card.label}
                  </p>
                  <p
                    className={`mt-2 font-extrabold tracking-tight ${
                      card.pending
                        ? "text-base text-warning"
                        : "text-2xl text-base-content"
                    }`}
                  >
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-base-content/65">
                    {card.sub}
                  </p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="card border border-base-300 bg-base-100 p-6 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold">Products by Category</h2>
            <p className="text-xs text-base-content/65">
              Distribution of catalog products across active grocery categories
            </p>
          </div>
          {hasCategoryData ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.productsByCategory}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="category" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar
                    dataKey="products"
                    fill="#15803d"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No category product data yet"
              description="This chart will populate automatically as products are added to categories."
            />
          )}
        </section>

        <section className="card border border-base-300 bg-base-100 p-6 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold">
              Store Managers by Account Status
            </h2>
            <p className="text-xs text-base-content/65">
              Real-time breakdown of active, pending, and inactive managers
            </p>
          </div>
          {hasManagerOrStoreData ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.storeManagerStatus}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#0f766e" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No store manager records yet"
              description="Account status charts will populate once store managers register."
            />
          )}
        </section>
      </div>
    </div>
  );
}
