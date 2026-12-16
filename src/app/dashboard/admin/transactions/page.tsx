"use client";

import { CreditCard, Info, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { fetchAdminTransactions } from "@/services/adminService";
import { ApiClientError } from "@/services/apiClient";
import type { AdminPagination, AdminTransaction } from "@/types/admin";
import { formatPrice } from "@/utilities/format";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [moduleReady, setModuleReady] = useState(true);
  const [pagination, setPagination] = useState<AdminPagination>({
    currentPage: 1,
    totalPages: 0,
    totalTransactions: 0,
    limit: 10,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [page, setPage] = useState(1);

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
        const res = await fetchAdminTransactions({
          search,
          status: statusFilter,
          method: methodFilter,
          page,
          limit: 10,
        });

        if (active) {
          setTransactions(res.data?.transactions ?? []);
          setModuleReady(res.data?.moduleReady ?? true);
          setPagination(
            res.data?.pagination ?? {
              currentPage: page,
              totalPages: 0,
              totalTransactions: 0,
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
              : "Failed to load payment transactions."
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
  }, [search, statusFilter, methodFilter, page, reloadTick]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Payment Transactions
        </h1>
        <p className="text-sm text-base-content/70">
          Read-only audit ledger across SSLCommerz and Cash on Delivery checkout
          groups.
        </p>
      </div>

      <div className="alert alert-info text-xs">
        <Info className="h-4 w-4 shrink-0" />
        <span>
          Transactions reflect verified backend Payment records. Automated
          provider refunds are not enabled in this configuration.
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 md:flex-row md:items-center">
        <label className="input input-bordered flex flex-1 items-center gap-2">
          <Search className="h-4 w-4 text-base-content/50" />
          <input
            type="search"
            placeholder="Search by transaction ID or checkout group..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="grow"
          />
        </label>

        <select
          aria-label="Filter transactions by payment method"
          value={methodFilter}
          onChange={(e) => {
            setPage(1);
            setMethodFilter(e.target.value);
          }}
          className="select select-bordered w-full md:w-44"
        >
          <option value="all">All Methods</option>
          <option value="sslcommerz">SSLCommerz</option>
          <option value="cod">Cash on Delivery</option>
        </select>

        <select
          aria-label="Filter transactions by payment status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="select select-bordered w-full md:w-44"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending (COD)</option>
          <option value="initiated">Initiated</option>
          <option value="failed">Failed</option>
          <option value="cancelled">Cancelled</option>
          <option value="refunded">Refunded</option>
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
          title="Transactions unavailable"
          message={error}
          onRetry={refresh}
        />
      ) : !moduleReady ? (
        <EmptyState
          title="Payment module unavailable"
          description="Connect the backend Payment service to view transactions."
          action={
            <span className="badge badge-info badge-soft gap-1.5 px-3 py-3 text-xs font-semibold">
              <CreditCard className="h-3.5 w-3.5" />
              Payment pipeline
            </span>
          }
        />
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No payment transactions available"
          description="Matching transaction records will appear here once customers initiate SSLCommerz or confirm COD."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs">
          <table className="table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Checkout Group</th>
                <th>Customer</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="font-mono text-xs font-semibold">
                    {tx.transactionId}
                  </td>
                  <td>
                    <div className="font-mono text-xs">
                      {tx.checkoutGroupId}
                    </div>
                    {tx.orderNumbers.length > 0 && (
                      <div className="text-[11px] text-base-content/60">
                        {tx.orderNumbers.join(", ")}
                      </div>
                    )}
                  </td>
                  <td>
                    <div className="font-medium">{tx.customerName}</div>
                    <div className="text-xs text-base-content/60">
                      {tx.customerEmail}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-sm badge-ghost uppercase font-semibold">
                      {tx.paymentMethod}
                    </span>
                  </td>
                  <td className="font-bold">
                    {formatPrice(tx.amount)}{" "}
                    <span className="text-xs font-normal text-base-content/60">
                      {tx.currency}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge badge-sm font-semibold capitalize ${
                        tx.paymentStatus === "paid"
                          ? "badge-success"
                          : tx.paymentStatus === "failed" ||
                              tx.paymentStatus === "cancelled"
                            ? "badge-error"
                            : "badge-warning"
                      }`}
                    >
                      {tx.paymentStatus}
                    </span>
                  </td>
                  <td className="text-xs text-base-content/70">
                    {new Date(tx.paidAt || tx.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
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
    </div>
  );
}
