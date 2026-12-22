"use client";

import { CreditCard, Eye, Layers, Search, X, XCircle } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { OrderStatusBadge } from "@/components/dashboard/OrderStatusBadge";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import {
  cancelCustomerOrderRequest,
  fetchCustomerOrderById,
  fetchCustomerOrders,
} from "@/services/customerService";
import {
  initiateSslcommerzRequest,
  selectCodRequest,
} from "@/services/paymentService";
import type { OrderDTO, SiblingOrderSummary } from "@/types/customer";
import { formatPrice } from "@/utilities/format";

const PROGRESS_STEPS = [
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "ready_for_delivery", label: "Ready" },
  { key: "out_for_delivery", label: "On Way" },
  { key: "delivered", label: "Delivered" },
] as const;

export default function CustomerOrdersPage() {
  const { showToast } = useToast();

  const [orders, setOrders] = useState<OrderDTO[]>([]);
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

  // Order detail modal
  const [detailOrder, setDetailOrder] = useState<OrderDTO | null>(null);
  const [siblingOrders, setSiblingOrders] = useState<SiblingOrderSummary[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);

  // Cancel confirmation
  const [cancelTarget, setCancelTarget] = useState<OrderDTO | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [paymentActionBusy, setPaymentActionBusy] = useState(false);

  const handlePayWithSslcommerz = async (checkoutGroupId: string) => {
    setPaymentActionBusy(true);
    try {
      const res = await initiateSslcommerzRequest(checkoutGroupId);
      if (res.data?.gatewayPageURL) {
        window.location.assign(res.data.gatewayPageURL);
      }
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Could not start SSLCommerz payment.",
        "error"
      );
      setPaymentActionBusy(false);
    }
  };

  const handleSelectCod = async (checkoutGroupId: string) => {
    setPaymentActionBusy(true);
    try {
      await selectCodRequest(checkoutGroupId);
      showToast("Payment method set to Cash on Delivery (COD).", "success");
      setDetailOrder(null);
      refresh();
    } catch (err) {
      showToast(
        err instanceof ApiClientError ? err.message : "Could not select COD.",
        "error"
      );
    } finally {
      setPaymentActionBusy(false);
    }
  };

  const refresh = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!detailOrder) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDetailOrder(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [detailOrder]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const res = await fetchCustomerOrders({
          search,
          status: statusFilter,
          page,
          limit: 10,
        });
        if (active) {
          setOrders(res.data?.orders ?? []);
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
              : "Failed to load your orders."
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

  const openOrderDetails = async (orderId: string) => {
    setDetailLoading(true);
    try {
      const res = await fetchCustomerOrderById(orderId);
      setDetailOrder(res.data?.order ?? null);
      setSiblingOrders(res.data?.siblingOrders ?? []);
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Could not load order details.",
        "error"
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelCustomerOrderRequest(cancelTarget.id);
      showToast(
        `Cancelled order ${cancelTarget.orderNumber} and restored stock.`,
        "success"
      );
      setCancelTarget(null);
      if (detailOrder?.id === cancelTarget.id) {
        setDetailOrder(null);
      }
      refresh();
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Could not cancel order.",
        "error"
      );
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">My Orders</h1>
        <p className="text-sm text-base-content/70">
          Track store-level orders, inspect historical snapshots, or cancel
          pending orders.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 sm:flex-row sm:items-center">
        <label className="input input-bordered flex flex-1 items-center gap-2">
          <Search className="h-4 w-4 text-base-content/50" />
          <input
            type="search"
            placeholder="Search by order # or checkout group ID..."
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
            <div key={idx} className="skeleton h-14 w-full" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load orders"
          message={error}
          onRetry={refresh}
        />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders found"
          description="Orders you place through checkout will appear here."
          action={
            <Link href="/shop" className="btn btn-primary btn-sm">
              Browse Groceries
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
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const storeName =
                  typeof order.store === "object" && order.store
                    ? order.store.name
                    : "Partner Store";
                const itemCount = order.items.reduce(
                  (sum, it) => sum + it.quantity,
                  0
                );
                return (
                  <tr key={order.id}>
                    <td>
                      <div className="font-mono text-xs font-bold">
                        {order.orderNumber}
                      </div>
                      <div className="text-[11px] text-base-content/55">
                        Group: {order.checkoutGroupId}
                      </div>
                    </td>
                    <td className="font-medium">{storeName}</td>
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
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          disabled={detailLoading}
                          onClick={() => void openOrderDetails(order.id)}
                          className="btn btn-outline btn-xs border-base-300 gap-1"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </button>
                        {order.orderStatus === "pending" && (
                          <button
                            type="button"
                            onClick={() => setCancelTarget(order)}
                            className="btn btn-outline btn-error btn-xs gap-1"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Cancel
                          </button>
                        )}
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
          <div className="modal-box max-w-2xl border border-base-300 bg-base-100">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-base-300 pb-3">
              <div>
                <h3 className="font-mono text-lg font-bold">
                  {detailOrder.orderNumber}
                </h3>
                <p className="text-xs text-base-content/65">
                  Checkout Group: {detailOrder.checkoutGroupId} •{" "}
                  {new Date(detailOrder.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <OrderStatusBadge status={detailOrder.orderStatus} />
                <button
                  type="button"
                  aria-label="Close order details"
                  onClick={() => setDetailOrder(null)}
                  className="btn btn-ghost btn-xs btn-square"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {detailOrder.orderStatus !== "cancelled" && (
              <ul className="steps steps-horizontal mt-4 w-full text-[11px]">
                {PROGRESS_STEPS.map((step, idx) => {
                  const activeIdx = PROGRESS_STEPS.findIndex(
                    (s) => s.key === detailOrder.orderStatus
                  );
                  return (
                    <li
                      key={step.key}
                      className={`step ${idx <= activeIdx ? "step-primary font-semibold" : ""}`}
                    >
                      {step.label}
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="mt-4 space-y-4">
              {/* Delivery Info */}
              <div className="rounded-xl border border-base-300 bg-base-200/60 p-3.5 text-xs">
                <p className="font-bold text-base-content">
                  Delivery Details
                </p>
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
                {detailOrder.deliveryInfo.deliveryNotes && (
                  <p className="mt-1 italic text-base-content/65">
                    Note: {detailOrder.deliveryInfo.deliveryNotes}
                  </p>
                )}
              </div>

              {/* Snapshots */}
              <div className="divide-y divide-base-300 rounded-xl border border-base-300">
                {detailOrder.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between gap-3 p-3 text-sm"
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

              {/* Payment Metadata */}
              <div className="grid grid-cols-1 gap-2 rounded-xl border border-base-300 bg-base-200/40 p-3.5 text-xs sm:grid-cols-3">
                <div>
                  <span className="text-base-content/60">Payment Method</span>
                  <p className="font-bold uppercase">
                    {detailOrder.paymentMethod === "unselected"
                      ? "Not Selected"
                      : detailOrder.paymentMethod}
                  </p>
                </div>
                <div>
                  <span className="text-base-content/60">Payment Status</span>
                  <p className="font-bold capitalize">
                    {detailOrder.paymentStatus}
                  </p>
                </div>
                <div>
                  <span className="text-base-content/60">Transaction ID</span>
                  <p className="font-mono font-semibold">
                    {detailOrder.transactionId || "—"}
                  </p>
                </div>
              </div>

              {/* Totals */}
              <dl className="space-y-1 text-sm">
                <div className="flex justify-between text-base-content/70">
                  <dt>Subtotal</dt>
                  <dd>{formatPrice(detailOrder.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-success">
                  <dt>Discount</dt>
                  <dd>-{formatPrice(detailOrder.discountAmount)}</dd>
                </div>
                <div className="flex justify-between text-base-content/70">
                  <dt>Delivery Charge</dt>
                  <dd>{formatPrice(detailOrder.deliveryCharge)}</dd>
                </div>
                <div className="flex justify-between border-t border-base-300 pt-2 font-extrabold">
                  <dt>Order Total</dt>
                  <dd className="text-primary">
                    {formatPrice(detailOrder.totalAmount)}
                  </dd>
                </div>
              </dl>

              {/* Multi-Store Checkout Sibling Links */}
              {siblingOrders.length > 0 && (
                <div className="rounded-xl border border-info/30 bg-info/5 p-3.5 text-xs">
                  <p className="mb-2 inline-flex items-center gap-1.5 font-bold text-info">
                    <Layers className="h-3.5 w-3.5" />
                    Other Store Orders in This Checkout Group
                  </p>
                  <ul className="space-y-1.5">
                    {siblingOrders.map((sib) => (
                      <li
                        key={sib.id}
                        className="flex items-center justify-between"
                      >
                        <button
                          type="button"
                          onClick={() => void openOrderDetails(sib.id)}
                          className="link link-primary font-mono font-semibold"
                        >
                          {sib.orderNumber} ({sib.storeName})
                        </button>
                        <span>
                          {formatPrice(sib.totalAmount)} • {sib.orderStatus}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="modal-action flex-wrap">
              {detailOrder.paymentStatus !== "paid" &&
                detailOrder.orderStatus !== "cancelled" && (
                  <>
                    <button
                      type="button"
                      disabled={paymentActionBusy}
                      onClick={() =>
                        void handlePayWithSslcommerz(
                          detailOrder.checkoutGroupId
                        )
                      }
                      className="btn btn-primary btn-sm gap-1.5"
                    >
                      <CreditCard className="h-4 w-4" />
                      Pay with SSLCommerz
                    </button>
                    {detailOrder.paymentMethod !== "cod" && (
                      <button
                        type="button"
                        disabled={paymentActionBusy}
                        onClick={() =>
                          void handleSelectCod(detailOrder.checkoutGroupId)
                        }
                        className="btn btn-outline btn-sm border-base-300"
                      >
                        Select COD
                      </button>
                    )}
                  </>
                )}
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
        open={Boolean(cancelTarget)}
        title="Cancel Pending Order?"
        description={
          cancelTarget
            ? `Cancelling order ${cancelTarget.orderNumber} will immediately release and restore its reserved product stock.`
            : ""
        }
        confirmLabel="Cancel Order"
        confirmVariant="error"
        loading={cancelling}
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => void handleConfirmCancel()}
      />
    </div>
  );
}
