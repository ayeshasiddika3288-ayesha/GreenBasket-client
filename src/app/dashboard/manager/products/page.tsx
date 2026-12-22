"use client";

import {
  Boxes,
  Edit3,
  ImagePlus,
  PlusCircle,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import { fetchCategories } from "@/services/catalogService";
import {
  deleteManagerProductRequest,
  fetchManagerProducts,
  updateManagerProductRequest,
  updateManagerProductStockRequest,
} from "@/services/managerService";
import type { Category, PaginationMeta } from "@/types/catalog";
import type { ManagerProduct } from "@/types/manager";
import { formatPrice } from "@/utilities/format";

export default function ManagerProductsPage() {
  const { showToast } = useToast();

  const [products, setProducts] = useState<ManagerProduct[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    currentPage: 1,
    totalPages: 0,
    totalProducts: 0,
    limit: 10,
  });

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  // Stock update modal
  const [stockTarget, setStockTarget] = useState<ManagerProduct | null>(null);
  const [stockQty, setStockQty] = useState("0");
  const [stockAvailable, setStockAvailable] = useState(true);

  // Edit product modal
  const [editTarget, setEditTarget] = useState<ManagerProduct | null>(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editUnit, setEditUnit] = useState("");
  const [editRegularPrice, setEditRegularPrice] = useState("");
  const [editDiscountPrice, setEditDiscountPrice] = useState("");
  const [editStockQty, setEditStockQty] = useState("0");
  const [editImageFile, setEditImageFile] = useState<File | null>(null);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<ManagerProduct | null>(null);
  const [mutationBusy, setMutationBusy] = useState(false);

  const refresh = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      try {
        const [prodRes, catRes] = await Promise.all([
          fetchManagerProducts({
            search,
            category: categoryFilter,
            availability: availabilityFilter,
            page,
            limit: 10,
          }),
          fetchCategories(),
        ]);

        if (active) {
          setProducts(prodRes.data?.products ?? []);
          setPagination(
            prodRes.data?.pagination ?? {
              currentPage: page,
              totalPages: 0,
              totalProducts: 0,
              limit: 10,
            }
          );
          setCategories(catRes.data?.categories ?? []);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load store products."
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
  }, [search, categoryFilter, availabilityFilter, page, reloadTick]);

  const openStockModal = (product: ManagerProduct) => {
    setStockTarget(product);
    setStockQty(String(product.stockQuantity));
    setStockAvailable(product.isAvailable);
  };

  const handleStockSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!stockTarget) return;
    setMutationBusy(true);
    try {
      await updateManagerProductStockRequest(stockTarget.id, {
        stockQuantity: Number(stockQty),
        isAvailable: Number(stockQty) <= 0 ? false : stockAvailable,
      });
      showToast(`Updated stock for "${stockTarget.name}".`, "success");
      setStockTarget(null);
      refresh();
    } catch (err) {
      showToast(
        err instanceof ApiClientError ? err.message : "Failed to update stock.",
        "error"
      );
    } finally {
      setMutationBusy(false);
    }
  };

  const openEditModal = (product: ManagerProduct) => {
    setEditTarget(product);
    setEditName(product.name);
    setEditDescription(product.description);
    setEditCategory(product.category?.id || "");
    setEditUnit(product.unit);
    setEditRegularPrice(String(product.regularPrice));
    setEditDiscountPrice(
      product.discountPrice !== null ? String(product.discountPrice) : ""
    );
    setEditStockQty(String(product.stockQuantity));
    setEditImageFile(null);
  };

  const handleEditFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setEditImageFile(null);
      return;
    }
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowed.includes(file.type)) {
      showToast(
        "Unsupported image format. Please choose JPEG, PNG, WebP, or AVIF.",
        "error"
      );
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast("Product image cannot exceed 5 MB.", "error");
      e.target.value = "";
      return;
    }
    setEditImageFile(file);
  };

  const handleEditSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editTarget) return;

    const reg = Number(editRegularPrice);
    const disc = editDiscountPrice.trim() ? Number(editDiscountPrice) : null;
    if (disc !== null && disc > reg) {
      showToast("Discount price cannot exceed regular price.", "error");
      return;
    }

    setMutationBusy(true);
    try {
      const formData = new FormData();
      formData.append("name", editName.trim());
      formData.append("description", editDescription.trim());
      if (editCategory) formData.append("category", editCategory);
      formData.append("unit", editUnit.trim());
      formData.append("regularPrice", String(reg));
      formData.append("discountPrice", disc === null ? "" : String(disc));
      formData.append("stockQuantity", editStockQty);
      if (editImageFile) {
        formData.append("image", editImageFile);
      }

      await updateManagerProductRequest(editTarget.id, formData);
      showToast(`Updated "${editName.trim()}" successfully.`, "success");
      setEditTarget(null);
      refresh();
    } catch (err) {
      showToast(
        err instanceof ApiClientError ? err.message : "Failed to update product.",
        "error"
      );
    } finally {
      setMutationBusy(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setMutationBusy(true);
    try {
      await deleteManagerProductRequest(deleteTarget.id);
      showToast(`Deleted "${deleteTarget.name}".`, "success");
      setDeleteTarget(null);
      refresh();
    } catch (err) {
      showToast(
        err instanceof ApiClientError ? err.message : "Failed to delete product.",
        "error"
      );
    } finally {
      setMutationBusy(false);
    }
  };

  const stockBadge = (product: ManagerProduct) => {
    if (product.stockStatus === "out_of_stock") {
      return <span className="badge badge-error badge-sm">Out of Stock</span>;
    }
    if (product.stockStatus === "low_stock") {
      return (
        <span className="badge badge-warning badge-sm">
          Low Stock ({product.stockQuantity})
        </span>
      );
    }
    return (
      <span className="badge badge-success badge-sm">
        In Stock ({product.stockQuantity})
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            My Products &amp; Inventory
          </h1>
          <p className="text-sm text-base-content/70">
            Manage products, pricing, and stock levels for your assigned store.
          </p>
        </div>
        <Link
          href="/dashboard/manager/add-product"
          className="btn btn-primary btn-sm gap-1.5"
        >
          <PlusCircle className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-base-300 bg-base-100 p-4 md:flex-row md:items-center">
        <label className="input input-bordered flex flex-1 items-center gap-2">
          <Search className="h-4 w-4 text-base-content/50" />
          <input
            type="search"
            placeholder="Search products in your store..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="grow"
          />
        </label>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => {
            setPage(1);
            setCategoryFilter(e.target.value);
          }}
          className="select select-bordered w-full md:w-48"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by inventory status"
          value={availabilityFilter}
          onChange={(e) => {
            setPage(1);
            setAvailabilityFilter(e.target.value);
          }}
          className="select select-bordered w-full md:w-48"
        >
          <option value="all">All Stock Levels</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3 rounded-2xl border border-base-300 bg-base-100 p-6">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="skeleton h-14 w-full" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load store products"
          message={error}
          onRetry={refresh}
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="No store products found"
          description="Add a new grocery item or clear your search/filter criteria."
          action={
            <Link
              href="/dashboard/manager/add-product"
              className="btn btn-primary btn-sm"
            >
              Add Product
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-base-300 bg-base-100 shadow-xs">
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Pricing</th>
                <th>Inventory</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg border border-base-300 bg-base-200">
                        <SafeImage
                          src={product.image}
                          alt={product.name}
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <div className="font-bold text-base-content">
                          {product.name}
                        </div>
                        <div className="text-xs text-base-content/60">
                          Unit: {product.unit}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-ghost badge-sm">
                      {product.category?.name || "Uncategorized"}
                    </span>
                  </td>
                  <td>
                    <div className="font-bold text-primary">
                      {formatPrice(product.effectivePrice)}
                    </div>
                    {product.hasDiscount && (
                      <div className="text-xs text-base-content/50 line-through">
                        {formatPrice(product.regularPrice)}
                      </div>
                    )}
                  </td>
                  <td>{stockBadge(product)}</td>
                  <td>
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openStockModal(product)}
                        className="btn btn-outline btn-xs border-base-300 gap-1"
                      >
                        <Boxes className="h-3.5 w-3.5" />
                        Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="btn btn-outline btn-xs border-base-300 gap-1"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(product)}
                        className="btn btn-outline btn-error btn-xs gap-1"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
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

      {/* Quick Stock Update Modal */}
      {stockTarget && (
        <div role="dialog" aria-modal="true" className="modal modal-open">
          <div className="modal-box border border-base-300 bg-base-100">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold">
                Update Stock: {stockTarget.name}
              </h3>
              <button
                type="button"
                aria-label="Close stock modal"
                onClick={() => setStockTarget(null)}
                className="btn btn-ghost btn-xs btn-square"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleStockSubmit} className="mt-4 space-y-4">
              <label className="flex w-full min-w-0 flex-col gap-1.5">
                <span className="text-sm font-medium text-base-content">
                  Stock Quantity
                </span>
                <input
                  type="number"
                  required
                  min={0}
                  step={1}
                  value={stockQty}
                  onChange={(e) => {
                    const val = e.target.value;
                    setStockQty(val);
                    if (Number(val) <= 0) setStockAvailable(false);
                  }}
                  className="input input-bordered h-11 w-full"
                />
              </label>

              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={Number(stockQty) > 0 && stockAvailable}
                  disabled={Number(stockQty) <= 0}
                  onChange={(e) => setStockAvailable(e.target.checked)}
                  className="toggle toggle-primary toggle-sm"
                />
                <span className="text-sm font-medium">
                  Available for customer purchase
                </span>
              </label>

              <div className="modal-action">
                <button
                  type="button"
                  disabled={mutationBusy}
                  onClick={() => setStockTarget(null)}
                  className="btn btn-ghost btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={mutationBusy}
                  className="btn btn-primary btn-sm"
                >
                  {mutationBusy ? "Updating..." : "Save Stock"}
                </button>
              </div>
            </form>
          </div>
          <div
            className="modal-backdrop bg-black/40"
            onClick={() => setStockTarget(null)}
          />
        </div>
      )}

      {/* Edit Product Modal */}
      {editTarget && (
        <div role="dialog" aria-modal="true" className="modal modal-open">
          <div className="modal-box max-w-2xl border border-base-300 bg-base-100">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-bold">
                Edit Product: {editTarget.name}
              </h3>
              <button
                type="button"
                aria-label="Close edit product modal"
                onClick={() => setEditTarget(null)}
                className="btn btn-ghost btn-xs btn-square"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    Name
                  </span>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="input input-bordered h-11 w-full"
                  />
                </label>

                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    Category
                  </span>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="select select-bordered h-11 w-full"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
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
                  required
                  minLength={5}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="textarea textarea-bordered min-h-24 w-full"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    Unit
                  </span>
                  <input
                    type="text"
                    required
                    value={editUnit}
                    onChange={(e) => setEditUnit(e.target.value)}
                    className="input input-bordered h-11 w-full"
                  />
                </label>
                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    Regular (৳)
                  </span>
                  <input
                    type="number"
                    required
                    min={0}
                    step="0.01"
                    value={editRegularPrice}
                    onChange={(e) => setEditRegularPrice(e.target.value)}
                    className="input input-bordered h-11 w-full"
                  />
                </label>
                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    Discount (৳)
                  </span>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="None"
                    value={editDiscountPrice}
                    onChange={(e) => setEditDiscountPrice(e.target.value)}
                    className="input input-bordered h-11 w-full"
                  />
                </label>
                <label className="flex w-full min-w-0 flex-col gap-1.5">
                  <span className="text-sm font-medium text-base-content">
                    Stock
                  </span>
                  <input
                    type="number"
                    required
                    min={0}
                    step={1}
                    value={editStockQty}
                    onChange={(e) => setEditStockQty(e.target.value)}
                    className="input input-bordered h-11 w-full"
                  />
                </label>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <span className="btn btn-outline btn-xs border-base-300 gap-1">
                  <ImagePlus className="h-3.5 w-3.5" />
                  Replace Image (Optional)
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleEditFileChange}
                  className="hidden"
                />
                <span className="text-xs text-base-content/65">
                  {editImageFile ? editImageFile.name : "Keeping current image"}
                </span>
              </label>

              <div className="modal-action">
                <button
                  type="button"
                  disabled={mutationBusy}
                  onClick={() => setEditTarget(null)}
                  className="btn btn-ghost btn-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={mutationBusy}
                  className="btn btn-primary btn-sm"
                >
                  {mutationBusy ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
          <div
            className="modal-backdrop bg-black/40"
            onClick={() => setEditTarget(null)}
          />
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product?"
        description={
          deleteTarget
            ? `Are you sure you want to permanently remove "${deleteTarget.name}" from your store?`
            : ""
        }
        confirmLabel="Delete Product"
        confirmVariant="error"
        loading={mutationBusy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDeleteConfirm()}
      />
    </div>
  );
}
