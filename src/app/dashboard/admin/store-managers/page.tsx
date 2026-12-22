"use client";

import {
  Check,
  Search,
  Store as StoreIcon,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useToast } from "@/providers/ToastProvider";
import {
  assignAdminManagerStore,
  fetchAdminStoreManagers,
  fetchAdminStores,
  updateAdminManagerStatus,
} from "@/services/adminService";
import { ApiClientError } from "@/services/apiClient";
import type {
  AdminPagination,
  AdminStore,
  AdminStoreManager,
} from "@/types/admin";
import type { UserStatus } from "@/types/auth";

export default function ManageStoreManagersPage() {
  const { showToast } = useToast();

  const [managers, setManagers] = useState<AdminStoreManager[]>([]);
  const [stores, setStores] = useState<AdminStore[]>([]);
  const [pagination, setPagination] = useState<AdminPagination>({
    currentPage: 1,
    totalPages: 0,
    totalManagers: 0,
    limit: 10,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Confirm status change dialog
  const [confirmTarget, setConfirmTarget] = useState<{
    manager: AdminStoreManager;
    nextStatus: UserStatus;
  } | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  // Assign store modal
  const [assignModalManager, setAssignModalManager] =
    useState<AdminStoreManager | null>(null);
  const [selectedStoreId, setSelectedStoreId] = useState<string>("");
  const [activateOnAssign, setActivateOnAssign] = useState(true);

  const refresh = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const [mgrRes, storeRes] = await Promise.all([
          fetchAdminStoreManagers({
            search,
            status: statusFilter,
            page,
            limit: 10,
          }),
          fetchAdminStores({ limit: 50 }),
        ]);

        if (active) {
          setManagers(mgrRes.data?.managers ?? []);
          setPagination(
            mgrRes.data?.pagination ?? {
              currentPage: page,
              totalPages: 0,
              totalManagers: 0,
              limit: 10,
            }
          );
          setStores(storeRes.data?.stores ?? []);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load Store Managers."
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

  const handleStatusChange = async (
    manager: AdminStoreManager,
    nextStatus: UserStatus
  ) => {
    setActionBusy(true);
    try {
      await updateAdminManagerStatus(manager.id, nextStatus);
      showToast(
        `${manager.name}'s account status updated to ${nextStatus}.`,
        "success"
      );
      setConfirmTarget(null);
      refresh();
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Failed to update manager status.",
        "error"
      );
    } finally {
      setActionBusy(false);
    }
  };

  const openAssignModal = (manager: AdminStoreManager) => {
    setAssignModalManager(manager);
    setSelectedStoreId(manager.assignedStore?.id || "");
    setActivateOnAssign(manager.status === "pending");
  };

  const handleAssignStoreSubmit = async () => {
    if (!assignModalManager) return;
    setActionBusy(true);
    try {
      await assignAdminManagerStore(assignModalManager.id, {
        storeId: selectedStoreId || null,
        activate: activateOnAssign,
      });
      showToast(
        selectedStoreId
          ? `Assigned store to ${assignModalManager.name}.`
          : `Removed store assignment from ${assignModalManager.name}.`,
        "success"
      );
      setAssignModalManager(null);
      refresh();
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Failed to update store assignment.",
        "error"
      );
    } finally {
      setActionBusy(false);
    }
  };

  const statusBadgeClass = (status: UserStatus) => {
    if (status === "active") return "badge-success";
    if (status === "pending") return "badge-warning";
    return "badge-error";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Manage Store Managers
        </h1>
        <p className="text-sm text-base-content/70">
          Approve pending registrations, activate or deactivate accounts, and
          assign stores safely.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 sm:flex-row sm:items-center">
        <label className="input input-bordered flex flex-1 items-center gap-2">
          <Search className="h-4 w-4 text-base-content/50" />
          <input
            type="search"
            placeholder="Search by manager name or email..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="grow"
          />
        </label>

        <select
          aria-label="Filter managers by status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="select select-bordered w-full sm:w-48"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending Approval</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3 rounded-2xl border border-base-300 bg-base-100 p-6">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="skeleton h-12 w-full" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load store managers"
          message={error}
          onRetry={refresh}
        />
      ) : managers.length === 0 ? (
        <EmptyState
          title="No store managers found"
          description="Registered Store Manager accounts matching your filter will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs">
          <table className="table">
            <thead>
              <tr>
                <th>Manager</th>
                <th>Status</th>
                <th>Assigned Store</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {managers.map((mgr) => (
                <tr key={mgr.id}>
                  <td>
                    <div className="font-bold text-base-content">
                      {mgr.name}
                    </div>
                    <div className="text-xs text-base-content/65">
                      {mgr.email}
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge badge-sm font-semibold capitalize ${statusBadgeClass(
                        mgr.status
                      )}`}
                    >
                      {mgr.status}
                    </span>
                  </td>
                  <td>
                    {mgr.assignedStore?.name ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                        <StoreIcon className="h-3.5 w-3.5 text-primary" />
                        {mgr.assignedStore.name}
                      </span>
                    ) : (
                      <span className="text-xs text-base-content/50">
                        Unassigned
                      </span>
                    )}
                  </td>
                  <td>
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openAssignModal(mgr)}
                        className="btn btn-outline btn-xs border-base-300 gap-1"
                      >
                        <StoreIcon className="h-3.5 w-3.5" />
                        {mgr.assignedStore ? "Change Store" : "Assign Store"}
                      </button>

                      {mgr.status !== "active" ? (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(mgr, "active")}
                          disabled={actionBusy}
                          className="btn btn-primary btn-xs gap-1"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          {mgr.status === "pending" ? "Approve" : "Activate"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmTarget({
                              manager: mgr,
                              nextStatus: "inactive",
                            })
                          }
                          className="btn btn-outline btn-error btn-xs gap-1"
                        >
                          <UserX className="h-3.5 w-3.5" />
                          Deactivate
                        </button>
                      )}
                    </div>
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

      {/* Confirm Deactivation Dialog */}
      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Deactivate Store Manager?"
        description={
          confirmTarget
            ? `Deactivating ${confirmTarget.manager.name} will immediately block them from accessing the Store Manager dashboard and protected APIs.`
            : ""
        }
        confirmLabel="Deactivate Manager"
        confirmVariant="error"
        loading={actionBusy}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={() => {
          if (confirmTarget) {
            void handleStatusChange(
              confirmTarget.manager,
              confirmTarget.nextStatus
            );
          }
        }}
      />

      {/* Assign Store Modal */}
      {assignModalManager && (
        <div role="dialog" aria-modal="true" className="modal modal-open">
          <div className="modal-box border border-base-300 bg-base-100">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold">
                Assign Store to {assignModalManager.name}
              </h3>
              <button
                type="button"
                aria-label="Close assignment modal"
                onClick={() => setAssignModalManager(null)}
                className="btn btn-ghost btn-xs btn-square"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-base-content/70">
              Any conflicting previous store or manager assignment will be
              safely cleared.
            </p>

            <div className="mt-4 space-y-4">
              <label className="flex w-full min-w-0 flex-col gap-1.5">
                <span className="text-sm font-medium text-base-content">
                  Select Store
                </span>
                <select
                  value={selectedStoreId}
                  onChange={(e) => setSelectedStoreId(e.target.value)}
                  className="select select-bordered h-11 w-full"
                >
                  <option value="">-- Unassign Store --</option>
                  {stores.map((store) => (
                    <option key={store.id} value={store.id}>
                      {store.name}
                      {store.manager && store.manager.id !== assignModalManager.id
                        ? ` (Currently: ${store.manager.name})`
                        : ""}
                    </option>
                  ))}
                </select>
              </label>

              {assignModalManager.status !== "active" && (
                <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-base-300 p-3">
                  <input
                    type="checkbox"
                    checked={activateOnAssign}
                    onChange={(e) => setActivateOnAssign(e.target.checked)}
                    className="checkbox checkbox-primary checkbox-sm"
                  />
                  <span className="text-sm font-medium">
                    Also approve &amp; activate this manager account
                  </span>
                </label>
              )}
            </div>

            <div className="modal-action">
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => setAssignModalManager(null)}
                className="btn btn-ghost btn-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={handleAssignStoreSubmit}
                className="btn btn-primary btn-sm gap-1"
              >
                <Check className="h-4 w-4" />
                Save Assignment
              </button>
            </div>
          </div>
          <div
            className="modal-backdrop bg-black/40"
            onClick={() => setAssignModalManager(null)}
          />
        </div>
      )}
    </div>
  );
}
