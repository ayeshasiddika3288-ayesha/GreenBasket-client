"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  PackageCheck,
  PackageX,
  RefreshCw,
  ShoppingBag,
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
import { ApiClientError } from "@/services/apiClient";
import { fetchManagerOverview } from "@/services/managerService";
import type { ManagerOverviewData } from "@/types/manager";
import { formatPrice } from "@/utilities/format";

export default function ManagerOverviewPage() {
  const [data, setData] = useState<ManagerOverviewData | null>(null);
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
        const res = await fetchManagerOverview();
        if (active) {
          setData(res.data ?? null);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load Store Manager overview."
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
        title="Store Manager overview unavailable"
        message={error || "Could not load store metrics."}
        onRetry={retry}
      />
    );
  }

  const { store, lowStockThreshold, metrics, charts, modules } = data;

  const kpiCards = [
    {
      label: "Total Products",
      value: metrics.totalProducts.toLocaleString(),
      sub: `Assigned to ${store.name}`,
      icon: Package,
      pending: false,
    },
    {
      label: "Available Products",
      value: metrics.availableProducts.toLocaleString(),
      sub: "In-stock & visible",
      icon: PackageCheck,
      pending: false,
    },
    {
      label: "Low Stock Products",
      value: metrics.lowStockProducts.toLocaleString(),
      sub: `Stock between 1 and ${lowStockThreshold} units`,
      icon: AlertTriangle,
      pending: false,
    },
    {
      label: "Out of Stock",
      value: metrics.outOfStockProducts.toLocaleString(),
      sub: "Needs restocking",
      icon: PackageX,
      pending: false,
    },
    {
      label: "Total Orders",
      value:
        modules.ordersReady && metrics.totalOrders !== null
          ? metrics.totalOrders.toLocaleString()
          : "Pending Module",
      sub: modules.ordersReady
        ? "Assigned store orders"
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
        ? "Awaiting confirmation"
        : "Connected in Orders phase",
      icon: Clock,
      pending: !modules.ordersReady,
    },
    {
      label: "Completed Orders",
      value:
        modules.ordersReady && metrics.completedOrders !== null
          ? metrics.completedOrders.toLocaleString()
          : "Pending Module",
      sub: modules.ordersReady
        ? "Delivered orders"
        : "Connected in Orders phase",
      icon: CheckCircle2,
      pending: !modules.ordersReady,
    },
    {
      label: "Total Sales",
      value:
        modules.paymentsReady && metrics.totalSales !== null
          ? formatPrice(metrics.totalSales)
          : "Pending Module",
      sub: modules.paymentsReady
        ? "Paid store transactions"
        : "Connected in Payments phase",
      icon: DollarSign,
      pending: !modules.paymentsReady,
    },
  ];

  const hasInventoryData = charts.inventoryBreakdown.some((d) => d.count > 0);
  const hasCategoryData = charts.productsByCategory.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight">
              {store.name} — Overview
            </h1>
            <span
              className={`badge badge-sm font-semibold ${
                store.isActive ? "badge-success" : "badge-error"
              }`}
            >
              {store.isActive ? "Active Store" : "Inactive Store"}
            </span>
          </div>
          <p className="mt-1 text-sm text-base-content/70">
            Real-time inventory and store metrics aggregated from MongoDB (low
            stock threshold: ≤ {lowStockThreshold} units).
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
            <h2 className="text-base font-bold">Store Inventory Health</h2>
            <p className="text-xs text-base-content/65">
              Healthy, low-stock (≤ {lowStockThreshold}), and out-of-stock
              product distribution
            </p>
          </div>
          {hasInventoryData ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.inventoryBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#15803d" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No store products yet"
              description="Inventory health charts will populate once you add products to your store."
            />
          )}
        </section>

        <section className="card border border-base-300 bg-base-100 p-6 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-bold">Store Products by Category</h2>
            <p className="text-xs text-base-content/65">
              Catalog assortment across grocery categories in {store.name}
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
                    fill="#0f766e"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              title="No category distribution yet"
              description="Add products to see your store's category distribution."
            />
          )}
        </section>
      </div>
    </div>
  );
}
