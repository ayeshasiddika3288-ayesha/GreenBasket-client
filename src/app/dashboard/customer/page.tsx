"use client";

import {
  CheckCircle2,
  Clock,
  RefreshCw,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { OrderStatusBadge } from "@/components/dashboard/OrderStatusBadge";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { ApiClientError } from "@/services/apiClient";
import { fetchCustomerOverview } from "@/services/customerService";
import type { CustomerOverviewData } from "@/types/customer";
import { formatPrice } from "@/utilities/format";

export default function CustomerOverviewPage() {
  const [data, setData] = useState<CustomerOverviewData | null>(null);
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
        const res = await fetchCustomerOverview();
        if (active) {
          setData(res.data ?? null);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load your dashboard overview."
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
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="card border border-base-300 bg-base-100 p-5"
            >
              <div className="skeleton h-4 w-28" />
              <div className="skeleton mt-3 h-8 w-16" />
            </div>
          ))}
        </div>
        <div className="skeleton h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Customer overview unavailable"
        message={error || "Could not load your order statistics."}
        onRetry={retry}
      />
    );
  }

  const { metrics, recentOrders } = data;

  const cards = [
    {
      label: "Total Orders",
      value: metrics.totalOrders.toLocaleString(),
      sub: "All store orders placed",
      icon: ShoppingBag,
    },
    {
      label: "Pending Orders",
      value: metrics.pendingOrders.toLocaleString(),
      sub: `${metrics.inProgressOrders} in fulfillment`,
      icon: Clock,
    },
    {
      label: "Completed / Delivered",
      value: metrics.deliveredOrders.toLocaleString(),
      sub: "Delivered to your address",
      icon: CheckCircle2,
    },
    {
      label: "Cancelled Orders",
      value: metrics.cancelledOrders.toLocaleString(),
      sub: "Stock restored automatically",
      icon: XCircle,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            My Grocery Overview
          </h1>
          <p className="text-sm text-base-content/70">
            Live summary of your GreenBasket orders and recent deliveries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/customer/cart"
            className="btn btn-primary btn-sm gap-1.5"
          >
            <ShoppingCart className="h-4 w-4" />
            My Cart
          </Link>
          <Link
            href="/assistant"
            className="btn btn-outline btn-sm gap-1.5 border-base-300 bg-base-100"
          >
            <Sparkles className="h-4 w-4 text-primary" />
            AI Assistant
          </Link>
          <button
            type="button"
            onClick={retry}
            className="btn btn-outline btn-sm gap-2 border-base-300 bg-base-100"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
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
                  <p className="mt-2 text-2xl font-extrabold text-base-content">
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

      {/* Recent Orders */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Recent Orders</h2>
          <Link
            href="/dashboard/customer/orders"
            className="text-sm font-semibold text-primary hover:underline"
          >
            View all orders →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <EmptyState
            title="No orders placed yet"
            description="Browse fresh groceries from local partner stores and place your first order."
            action={
              <Link href="/shop" className="btn btn-primary btn-sm">
                Start Shopping
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs">
            <table className="table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Store</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => {
                  const storeName =
                    typeof order.store === "object" && order.store
                      ? order.store.name
                      : "Partner Store";
                  return (
                    <tr key={order.id}>
                      <td className="font-mono text-xs font-semibold">
                        {order.orderNumber}
                      </td>
                      <td className="font-medium">{storeName}</td>
                      <td className="text-xs text-base-content/70">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="font-bold">
                        {formatPrice(order.totalAmount)}
                      </td>
                      <td>
                        <span className="badge badge-sm badge-ghost capitalize">
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td>
                        <OrderStatusBadge status={order.orderStatus} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
