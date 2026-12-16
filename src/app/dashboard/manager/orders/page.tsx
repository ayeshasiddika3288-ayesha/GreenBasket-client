"use client";

import { ClipboardList, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { OrderStatusBadge } from "@/components/dashboard/OrderStatusBadge";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { ApiClientError } from "@/services/apiClient";
import { fetchManagerOrders } from "@/services/managerService";
import type { ManagerOrder } from "@/types/manager";
import { formatPrice } from "@/utilities/format";

export default function ManagerOrdersPage() {
  const [orders, setOrders] = useState<ManagerOrder[]>([]);
  const [moduleReady, setModuleReady] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refresh = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const res = await fetchManagerOrders({
          search,
          status: statusFilter,
          limit: 10,
        });
        if (active) {
          setOrders(res.data?.orders ?? []);
          setModuleReady(Boolean(res.data?.moduleReady));
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load store orders."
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
  }, [search, statusFilter, reloadTick]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Manage Store Orders
        </h1>
        <p className="text-sm text-base-content/70">
          Review incoming orders for your assigned store and manage fulfillment
          statuses.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 sm:flex-row sm:items-center">
        <label className="input input-bordered flex flex-1 items-center gap-2">
          <Search className="h-4 w-4 text-base-content/50" />
          <input
            type="search"
            placeholder="Search by order number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="grow"
          />
        </label>

        <select
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="select select-bordered w-full sm:w-52"
        >
          <option value="all">All Order Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="ready_for_delivery">Ready for Delivery</option>
          <option value="out_for_delivery">Out for Delivery</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3 rounded-2xl border border-base-300 bg-base-100 p-6">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="skeleton h-12 w-full" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load orders"
          message={error}
          onRetry={refresh}
        />
      ) : !moduleReady ? (
        <div className="rounded-3xl border border-base-300 bg-base-100 p-8">
          <EmptyState
            title="Awaiting Customer Orders Module (Step 6)"
            description="Incoming orders for your assigned store will appear here once the Order and Checkout system is connected in Step 6. Supported statuses: Pending, Confirmed, Ready for Delivery, Out for Delivery, Delivered, and Cancelled."
            action={
              <span className="badge badge-info badge-soft gap-1.5 px-3 py-3 text-xs font-semibold">
                <ClipboardList className="h-3.5 w-3.5" />
                Assigned-store order isolation ready
              </span>
            }
          />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          title="No store orders placed yet"
          description="Customer orders placed for your store will display here."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs">
          <table className="table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Order Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Order Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="font-mono text-xs font-semibold">
                    {order.orderNumber}
                  </td>
                  <td className="font-medium">{order.customerName}</td>
                  <td className="text-xs text-base-content/70">
                    {new Date(order.orderDate).toLocaleString()}
                  </td>
                  <td className="font-bold">{formatPrice(order.totalAmount)}</td>
                  <td>
                    <span className="badge badge-sm badge-ghost capitalize">
                      {order.paymentStatus}
                    </span>
                  </td>
                  <td>
                    <OrderStatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
