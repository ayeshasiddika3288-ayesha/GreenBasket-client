"use client";

import { Banknote, ClipboardList, Eye, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { OrderStatusBadge } from "@/components/dashboard/OrderStatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import {
  confirmManagerCodCollectedRequest,
  fetchManagerOrders,
  updateManagerOrderStatusRequest,
} from "@/services/managerService";
import type { ManagerOrder, ManagerOrderStatus } from "@/types/manager";
import { formatPrice } from "@/utilities/format";

const ALLOWED_NEXT_STATUSES: Record<
  ManagerOrderStatus,
  Array<{ status: ManagerOrderStatus; label: string }>
> = {
  pending: [
    { status: "confirmed", label: "Confirm Order" },
    { status: "cancelled", label: "Cancel Order" },
  ],
  confirmed: [
    { status: "ready_for_delivery", label: "Mark Ready for Delivery" },
    { status: "cancelled", label: "Cancel Order" },
  ],
  ready_for_delivery: [
    { status: "out_for_delivery", label: "Mark Out for Delivery" },
  ],
  out_for_delivery: [{ status: "delivered", label: "Mark Delivered" }],
  delivered: [],
  cancelled: [],
};

export default function ManagerOrdersPage() {
  const { showToast } = useToast();

  const [orders, setOrders] = useState<ManagerOrder[]>([]);
  const [moduleReady, setModuleReady] = useState(true);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalOrders: 0,
    limit: 10,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [detailOrder, setDetailOrder] = useState<ManagerOrder | null>(null);
  const [pendingCancel, setPendingCancel] = useState<ManagerOrder | null>(null);
  const [pendingCodConfirm, setPendingCodConfirm] =
    useState<ManagerOrder | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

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
          page,
          limit: 10,
        });
        if (active) {
          setOrders(res.data?.orders ?? []);
          setModuleReady(res.data?.moduleReady ?? true);
          setPagination(
            res.data?.pagination ?? {
              currentPage: page,
              totalPages: 0,
              totalOrders: 0,
              limit: 10,
            }
          );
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
  }, [search, statusFilter, page, reloadTick]);

  const applyStatusTransition = async (
    order: ManagerOrder,
    nextStatus: ManagerOrderStatus
  ) => {
    setUpdatingOrderId(order.id);
    try {
      await updateManagerOrderStatusRequest(order.id, nextStatus);
      showToast(
        `Order ${order.orderNumber} updated to "${nextStatus.replace(/_/g, " ")}".`,
        "success"
      );
      setPendingCancel(null);
      if (detailOrder?.id === order.id) {
        setDetailOrder(null);
      }
      refresh();
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Failed to update order status.",
        "error"
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const confirmCodCollected = async (order: ManagerOrder) => {
    setUpdatingOrderId(order.id);
    try {
      await confirmManagerCodCollectedRequest(order.id);
      showToast(
        `Confirmed COD cash collection for order ${order.orderNumber}.`,
        "success"
      );
      setPendingCodConfirm(null);
      refresh();
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Failed to confirm COD collection.",
        "error"
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Manage Store Orders
        </h1>
        <p className="text-sm text-base-content/70">
          Review incoming orders for your assigned store and advance valid
          fulfillment statuses.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 sm:flex-row sm:items-center">
        <label className="input input-bordered flex flex-1 items-center gap-2">
          <Search className="h-4 w-4 text-base-content/50" />
          <input
            type="search"
            placeholder="Search by order number..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="grow"
          />
        </label>

        <select
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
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
        <EmptyState
          title="Orders module unavailable"
          description="Connect the backend Order service to view assigned store orders."
          action={
            <span className="badge badge-info badge-soft gap-1.5 px-3 py-3 text-xs font-semibold">
              <ClipboardList className="h-3.5 w-3.5" />
              Store-isolated pipeline
            </span>
          }
        />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No store orders found"
          description="Incoming customer orders for your assigned store will display here."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs">
          <table className="table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Order Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Order Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const customerName =
                  typeof order.customer === "object" && order.customer
                    ? order.customer.name
                    : order.deliveryInfo?.recipientName || "Customer";
                const itemCount = order.items.reduce(
                  (sum, item) => sum + item.quantity,
                  0
                );
                const transitions =
                  ALLOWED_NEXT_STATUSES[order.orderStatus] || [];
                const busy = updatingOrderId === order.id;

                return (
                  <tr key={order.id}>
                    <td className="font-mono text-xs font-semibold">
                      {order.orderNumber}
                    </td>
                    <td>
                      <div className="font-medium">{customerName}</div>
                      <div className="text-xs text-base-content/60">
                        {order.deliveryInfo?.contactNumber}
                      </div>
                    </td>
                    <td className="text-xs text-base-content/70">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="text-xs">{itemCount} item(s)</td>
                    <td className="font-bold">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td>
                      <div className="flex flex-col gap-1">
                        <span
                          className={`badge badge-sm font-semibold capitalize ${
                            order.paymentStatus === "paid"
                              ? "badge-success"
                              : "badge-ghost"
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                        <span className="text-[11px] uppercase text-base-content/60">
                          {order.paymentMethod === "unselected"
                            ? "Unpaid"
                            : order.paymentMethod}
                        </span>
                      </div>
                    </td>
                    <td>
                      <OrderStatusBadge status={order.orderStatus} />
                    </td>
                    <td>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailOrder(order)}
                          className="btn btn-outline btn-xs border-base-300 gap-1"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>

                        {order.paymentMethod === "cod" &&
                          order.orderStatus === "delivered" &&
                          order.paymentStatus === "unpaid" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => setPendingCodConfirm(order)}
                              className="btn btn-success btn-xs gap-1"
                            >
                              <Banknote className="h-3.5 w-3.5" />
                              Confirm Cash Collected
                            </button>
                          )}

                        {transitions.map((opt) => (
                          <button
                            key={opt.status}
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              if (opt.status === "cancelled") {
                                setPendingCancel(order);
                              } else {
                                void applyStatusTransition(order, opt.status);
                              }
                            }}
                            className={`btn btn-xs ${
                              opt.status === "cancelled"
                                ? "btn-outline btn-error"
                                : "btn-primary"
                            }`}
                          >
                            {busy ? "..." : opt.label}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={pagination.currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="btn btn-outline btn-sm border-base-300"
          >
            Previous
          </button>
          <span className="text-sm font-medium">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={pagination.currentPage >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="btn btn-outline btn-sm border-base-300"
          >
            Next
          </button>
        </div>
      )}

      {/* Order Details Modal */}
      {detailOrder && (
        <div role="dialog" aria-modal="true" className="modal modal-open">
          <div className="modal-box max-w-xl border border-base-300 bg-base-100">
            <div className="flex items-center justify-between border-b border-base-300 pb-3">
              <div>
                <h3 className="font-mono text-lg font-bold">
                  {detailOrder.orderNumber}
                </h3>
                <p className="text-xs text-base-content/65">
                  {new Date(detailOrder.createdAt).toLocaleString()}
                </p>
              </div>
              <OrderStatusBadge status={detailOrder.orderStatus} />
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="rounded-xl border border-base-300 bg-base-200/60 p-3 text-xs">
                <p className="font-bold">Recipient &amp; Address</p>
                <p className="mt-1">
                  {detailOrder.deliveryInfo.recipientName} •{" "}
                  {detailOrder.deliveryInfo.contactNumber}
                </p>
                <p className="text-base-content/75">
                  {detailOrder.deliveryInfo.deliveryAddress}
                </p>
                {detailOrder.deliveryInfo.postcode && (
                  <p className="text-xs text-base-content/65">
                    Postcode: {detailOrder.deliveryInfo.postcode}
                  </p>
                )}
              </div>

              <div className="divide-y divide-base-300 rounded-xl border border-base-300">
                {detailOrder.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between p-3"
                  >
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-xs text-base-content/65">
                        {item.quantity} × {formatPrice(item.unitPrice)} (
                        {item.unit})
                      </p>
                    </div>
                    <span className="font-bold">
                      {formatPrice(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between font-extrabold">
                <span>Total Amount</span>
                <span className="text-primary">
                  {formatPrice(detailOrder.totalAmount)}
                </span>
              </div>
            </div>

            <div className="modal-action">
              <button
                type="button"
                onClick={() => setDetailOrder(null)}
                className="btn btn-sm"
              >
                Close
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop bg-black/40"
            onClick={() => setDetailOrder(null)}
          />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingCancel)}
        title="Cancel Store Order?"
        description={
          pendingCancel
            ? `Cancelling order ${pendingCancel.orderNumber} will restore its reserved inventory stock.`
            : ""
        }
        confirmLabel="Cancel Order"
        confirmVariant="error"
        loading={Boolean(updatingOrderId)}
        onCancel={() => setPendingCancel(null)}
        onConfirm={() => {
          if (pendingCancel) {
            void applyStatusTransition(pendingCancel, "cancelled");
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingCodConfirm)}
        title="Confirm Cash on Delivery Collected?"
        description={
          pendingCodConfirm
            ? `Confirm that cash (${formatPrice(pendingCodConfirm.totalAmount)}) has been collected for delivered COD order ${pendingCodConfirm.orderNumber}.`
            : ""
        }
        confirmLabel="Confirm Cash Collected"
        confirmVariant="primary"
        loading={Boolean(updatingOrderId)}
        onCancel={() => setPendingCodConfirm(null)}
        onConfirm={() => {
          if (pendingCodConfirm) {
            void confirmCodCollected(pendingCodConfirm);
          }
        }}
      />
    </div>
  );
}
