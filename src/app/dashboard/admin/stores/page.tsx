"use client";

import {
  Edit3,
  MapPin,
  Plus,
  Power,
  Search,
  User as UserIcon,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useToast } from "@/providers/ToastProvider";
import {
  createAdminStoreRequest,
  fetchAdminStoreManagers,
  fetchAdminStores,
  updateAdminStoreRequest,
  updateAdminStoreStatusRequest,
} from "@/services/adminService";
import { ApiClientError } from "@/services/apiClient";
import type {
  AdminPagination,
  AdminStore,
  AdminStoreManager,
} from "@/types/admin";
import { formatStoreAddress } from "@/utilities/format";

interface StoreFormState {
  name: string;
  description: string;
  logo: string;
  street: string;
  area: string;
  city: string;
  postalCode: string;
  phone: string;
  email: string;
  managerId: string;
  isActive: boolean;
}

const INITIAL_FORM: StoreFormState = {
  name: "",
  description: "",
  logo: "",
  street: "",
  area: "",
  city: "",
  postalCode: "",
  phone: "",
  email: "",
  managerId: "",
  isActive: true,
};

export default function ManageStoresPage() {
  const { showToast } = useToast();

  const [stores, setStores] = useState<AdminStore[]>([]);
  const [managers, setManagers] = useState<AdminStoreManager[]>([]);
  const [pagination, setPagination] = useState<AdminPagination>({
    currentPage: 1,
    totalPages: 0,
    totalStores: 0,
    limit: 10,
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingStore, setEditingStore] = useState<AdminStore | null>(null);
  const [formState, setFormState] = useState<StoreFormState>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [confirmDeactivate, setConfirmDeactivate] = useState<AdminStore | null>(
    null
  );

  const refresh = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const [storeRes, mgrRes] = await Promise.all([
          fetchAdminStores({ search, status: statusFilter, page, limit: 10 }),
          fetchAdminStoreManagers({ limit: 50 }),
        ]);

        if (active) {
          setStores(storeRes.data?.stores ?? []);
          setPagination(
            storeRes.data?.pagination ?? {
              currentPage: page,
              totalPages: 0,
              totalStores: 0,
              limit: 10,
            }
          );
          setManagers(mgrRes.data?.managers ?? []);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load stores."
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

  const openCreateModal = () => {
    setEditingStore(null);
    setFormState(INITIAL_FORM);
    setFormOpen(true);
  };

  const openEditModal = (store: AdminStore) => {
    setEditingStore(store);
    setFormState({
      name: store.name,
      description: store.description || "",
      logo: store.logo || "",
      street: store.address?.street || "",
      area: store.address?.area || "",
      city: store.address?.city || "",
      postalCode: store.address?.postalCode || "",
      phone: store.contact?.phone || "",
      email: store.contact?.email || "",
      managerId: store.manager?.id || "",
      isActive: store.isActive,
    });
    setFormOpen(true);
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);

    const payload = {
      name: formState.name.trim(),
      description: formState.description.trim(),
      logo: formState.logo.trim(),
      address: {
        street: formState.street.trim(),
        area: formState.area.trim(),
        city: formState.city.trim(),
        postalCode: formState.postalCode.trim(),
        country: "Bangladesh",
      },
      contact: {
        phone: formState.phone.trim(),
        email: formState.email.trim(),
      },
      managerId: formState.managerId || null,
      isActive: formState.isActive,
    };

    try {
      if (editingStore) {
        await updateAdminStoreRequest(editingStore.id, payload);
        showToast(`Updated "${payload.name}" successfully.`, "success");
      } else {
        await createAdminStoreRequest(payload);
        showToast(`Created store "${payload.name}" successfully.`, "success");
      }
      setFormOpen(false);
      refresh();
    } catch (err) {
      showToast(
        err instanceof ApiClientError ? err.message : "Failed to save store.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStoreStatus = async (store: AdminStore, nextActive: boolean) => {
    setSubmitting(true);
    try {
      await updateAdminStoreStatusRequest(store.id, nextActive);
      showToast(
        `Store "${store.name}" is now ${nextActive ? "active" : "inactive"}.`,
        "success"
      );
      setConfirmDeactivate(null);
      refresh();
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Failed to update store status.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Manage Stores
          </h1>
          <p className="text-sm text-base-content/70">
            Create partner grocery stores, update details, toggle visibility,
            and assign Store Managers.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="btn btn-primary btn-sm gap-1.5"
        >
          <Plus className="h-4 w-4" />
          Add Store
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 sm:flex-row sm:items-center">
        <label className="input input-bordered flex flex-1 items-center gap-2">
          <Search className="h-4 w-4 text-base-content/50" />
          <input
            type="search"
            placeholder="Search stores by name, area, or city..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="grow"
          />
        </label>

        <select
          aria-label="Filter stores by status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="select select-bordered w-full sm:w-44"
        >
          <option value="all">All Stores</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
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
          title="Could not load stores"
          message={error}
          onRetry={refresh}
        />
      ) : stores.length === 0 ? (
        <EmptyState
          title="No grocery stores found"
          description="Add a new partner grocery store or adjust your search filters."
          action={
            <button
              type="button"
              onClick={openCreateModal}
              className="btn btn-primary btn-sm"
            >
              Add First Store
            </button>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs">
          <table className="table">
            <thead>
              <tr>
                <th>Store</th>
                <th>Location</th>
                <th>Assigned Manager</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((store) => (
                <tr key={store.id}>
                  <td>
                    <div className="font-bold text-base-content">
                      {store.name}
                    </div>
                    <div className="text-xs text-base-content/60">
                      {store.contact?.phone || store.contact?.email || store.slug}
                    </div>
                  </td>
                  <td>
                    <span className="inline-flex items-center gap-1 text-sm text-base-content/80">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {formatStoreAddress(store.address)}
                    </span>
                  </td>
                  <td>
                    {store.manager?.name ? (
                      <div className="inline-flex items-center gap-1.5 text-sm">
                        <UserIcon className="h-3.5 w-3.5 text-primary" />
                        <span>{store.manager.name}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-base-content/50">
                        Unassigned
                      </span>
                    )}
                  </td>
                  <td>
                    <span
                      className={`badge badge-sm font-semibold ${
                        store.isActive ? "badge-success" : "badge-error"
                      }`}
                    >
                      {store.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(store)}
                        className="btn btn-outline btn-xs border-base-300 gap-1"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      {store.isActive ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeactivate(store)}
                          className="btn btn-outline btn-error btn-xs gap-1"
                        >
                          <Power className="h-3.5 w-3.5" />
                          Deactivate
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleStoreStatus(store, true)}
                          disabled={submitting}
                          className="btn btn-primary btn-xs gap-1"
                        >
                          <Power className="h-3.5 w-3.5" />
                          Activate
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

      {/* Create / Edit Store Modal */}
      {formOpen && (
        <div role="dialog" aria-modal="true" className="modal modal-open">
          <div className="modal-box max-w-2xl border border-base-300 bg-base-100">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold">
                {editingStore ? `Edit Store: ${editingStore.name}` : "Add New Store"}
              </h3>
              <button
                type="button"
                aria-label="Close store modal"
                onClick={() => setFormOpen(false)}
                className="btn btn-ghost btn-xs btn-square"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    Store Name *
                  </span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={formState.name}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, name: e.target.value }))
                    }
                    className="input input-bordered h-11 w-full"
                  />
                </label>

                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    Assign Store Manager
                  </span>
                  <select
                    value={formState.managerId}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, managerId: e.target.value }))
                    }
                    className="select select-bordered h-11 w-full"
                  >
                    <option value="">-- Unassigned --</option>
                    {managers.map((mgr) => (
                      <option key={mgr.id} value={mgr.id}>
                        {mgr.name} ({mgr.status})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex w-full min-w-0 flex-col gap-1.5">
                <span className="text-sm font-medium text-base-content">
                  Description
                </span>
                <textarea
                  rows={3}
                  value={formState.description}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, description: e.target.value }))
                  }
                  className="textarea textarea-bordered min-h-24 w-full"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    Logo URL
                  </span>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formState.logo}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, logo: e.target.value }))
                    }
                    className="input input-bordered h-11 w-full"
                  />
                </label>

                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    Contact Phone
                  </span>
                  <input
                    type="text"
                    value={formState.phone}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, phone: e.target.value }))
                    }
                    className="input input-bordered h-11 w-full"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    Area
                  </span>
                  <input
                    type="text"
                    value={formState.area}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, area: e.target.value }))
                    }
                    className="input input-bordered h-11 w-full"
                  />
                </label>
                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    City
                  </span>
                  <input
                    type="text"
                    value={formState.city}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, city: e.target.value }))
                    }
                    className="input input-bordered h-11 w-full"
                  />
                </label>
                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    Contact Email
                  </span>
                  <input
                    type="email"
                    value={formState.email}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, email: e.target.value }))
                    }
                    className="input input-bordered h-11 w-full"
                  />
                </label>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 pt-1">
                <input
                  type="checkbox"
                  checked={formState.isActive}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, isActive: e.target.checked }))
                  }
                  className="toggle toggle-primary toggle-sm"
                />
                <span className="text-sm font-medium">Store is active</span>
              </label>

              <div className="modal-action">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setFormOpen(false)}
                  className="btn btn-ghost btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn btn-primary btn-sm"
                >
                  {submitting
                    ? "Saving..."
                    : editingStore
                      ? "Save Changes"
                      : "Create Store"}
                </button>
              </div>
            </form>
          </div>
          <div
            className="modal-backdrop bg-black/40"
            onClick={() => setFormOpen(false)}
          />
        </div>
      )}

      {/* Confirm Store Deactivation */}
      <ConfirmDialog
        open={Boolean(confirmDeactivate)}
        title="Deactivate Store?"
        description={
          confirmDeactivate
            ? `Deactivating "${confirmDeactivate.name}" will hide the store and its products from the public marketplace.`
            : ""
        }
        confirmLabel="Deactivate Store"
        confirmVariant="error"
        loading={submitting}
        onCancel={() => setConfirmDeactivate(null)}
        onConfirm={() => {
          if (confirmDeactivate) {
            void toggleStoreStatus(confirmDeactivate, false);
          }
        }}
      />
    </div>
  );
}
