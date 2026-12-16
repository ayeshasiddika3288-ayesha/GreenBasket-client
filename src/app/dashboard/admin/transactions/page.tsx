"use client";

import { CreditCard, Search } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { fetchAdminTransactions } from "@/services/adminService";
import { ApiClientError } from "@/services/apiClient";
import type { AdminPagination, AdminTransaction } from "@/types/admin";
import { formatPrice } from "@/utilities/format";

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [moduleReady, setModuleReady] = useState(false);
  const [pagination, setPagination] = useState<AdminPagination>({
    currentPage: 1,
    totalPages: 0,
    totalTransactions: 0,
    limit: 10,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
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
          page,
          limit: 10,
        });

        if (active) {
          setTransactions(res.data?.transactions ?? []);
          setModuleReady(Boolean(res.data?.moduleReady));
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
  }, [search, statusFilter, page, reloadTick]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Payment Transactions
        </h1>
        <p className="text-sm text-base-content/70">
          Monitor platform payment records across Cash on Delivery and online
          payment gateways.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 sm:flex-row sm:items-center">
        <label className="input input-bordered flex flex-1 items-center gap-2">
          <Search className="h-4 w-4 text-base-content/50" />
          <input
            type="search"
            placeholder="Search by transaction ID or order number..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="grow"
          />
        </label>

        <select
          aria-label="Filter transactions by payment status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="select select-bordered w-full sm:w-48"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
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
          title="Transactions unavailable"
          message={error}
          onRetry={refresh}
        />
      ) : !moduleReady ? (
        <div className="rounded-3xl border border-base-300 bg-base-100 p-8">
          <EmptyState
            title="Awaiting Order & Payment Models"
            description="No payment transactions are shown yet because the Order and Payment models will be connected in the upcoming Checkout & Payment phase."
            action={
              <span className="badge badge-info badge-soft gap-1.5 px-3 py-3 text-xs font-semibold">
                <CreditCard className="h-3.5 w-3.5" />
                Live transaction pipeline ready
              </span>
            }
          />
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState
          title="No payment transactions available"
          description="Matching transaction records will appear here once customers complete checkout."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs">
          <table className="table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Order Number</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Payment Status</th>
                <th>Payment Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="font-mono text-xs font-semibold">
                    {tx.transactionId}
                  </td>
                  <td className="font-medium">{tx.orderNumber}</td>
                  <td>
                    <div className="font-medium">{tx.customerName}</div>
                    <div className="text-xs text-base-content/60">
                      {tx.customerEmail}
                    </div>
                  </td>
                  <td className="font-bold">{formatPrice(tx.amount)}</td>
                  <td>
                    <span
                      className={`badge badge-sm font-semibold capitalize ${
                        tx.status === "paid"
                          ? "badge-success"
                          : tx.status === "failed" || tx.status === "cancelled"
                            ? "badge-error"
                            : "badge-warning"
                      }`}
                    >
                      {tx.status}
                    </span>
                  </td>
                  <td className="text-xs text-base-content/70">
                    {new Date(tx.paidAt).toLocaleString()}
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
