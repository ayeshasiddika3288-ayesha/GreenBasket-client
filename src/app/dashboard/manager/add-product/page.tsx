"use client";

import { AlertCircle, ImagePlus, PlusCircle, Store as StoreIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import { fetchCategories } from "@/services/catalogService";
import {
  createManagerProductRequest,
  fetchManagerStore,
} from "@/services/managerService";
import type { Category } from "@/types/catalog";

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export default function AddProductPage() {
  const { showToast } = useToast();
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [storeName, setStoreName] = useState("");
  const [loadingMeta, setLoadingMeta] = useState(true);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [unit, setUnit] = useState("");
  const [regularPrice, setRegularPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("0");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadMeta = async () => {
      try {
        const [catRes, storeRes] = await Promise.all([
          fetchCategories(),
          fetchManagerStore(),
        ]);
        if (active) {
          const loadedCats = catRes.data?.categories ?? [];
          setCategories(loadedCats);
          if (loadedCats.length > 0) {
            setCategory(loadedCats[0].id);
          }
          setStoreName(storeRes.data?.store?.name || "");
        }
      } catch (err) {
        if (active) {
          setErrorMessage(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load categories or store details."
          );
        }
      } finally {
        if (active) {
          setLoadingMeta(false);
        }
      }
    };

    void loadMeta();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setErrorMessage(null);

    if (!file) {
      setImageFile(null);
      setPreviewUrl(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrorMessage(
        "Unsupported image format. Please choose a JPEG, PNG, WebP, or AVIF file."
      );
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrorMessage("Image file size cannot exceed 5 MB.");
      event.target.value = "";
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    if (!imageFile) {
      setErrorMessage("Please select a product image to upload.");
      return;
    }

    const reg = Number(regularPrice);
    const disc = discountPrice.trim() ? Number(discountPrice) : null;
    if (disc !== null && disc > reg) {
      setErrorMessage("Discount price cannot exceed regular price.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("description", description.trim());
      formData.append("category", category);
      formData.append("unit", unit.trim());
      formData.append("regularPrice", String(reg));
      if (disc !== null) {
        formData.append("discountPrice", String(disc));
      }
      formData.append("stockQuantity", stockQuantity);
      formData.append("image", imageFile);

      await createManagerProductRequest(formData);
      showToast(`Added "${name.trim()}" to ${storeName || "your store"}.`, "success");
      router.push("/dashboard/manager/products");
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : "Failed to add product.";
      setErrorMessage(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Add Product</h1>
        <p className="text-sm text-base-content/70">
          Add a new grocery product to your assigned store with Cloudinary image
          upload.
        </p>
      </div>

      {errorMessage && (
        <div role="alert" className="alert alert-error text-sm">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="card border border-base-300 bg-base-100 p-6 shadow-xs sm:p-8"
      >
        <div className="space-y-5">
          {/* Assigned Store (Read-only) */}
          <div className="flex items-center gap-2 rounded-xl border border-base-300 bg-base-200/70 px-4 py-3 text-sm">
            <StoreIcon className="h-4 w-4 text-primary" />
            <span className="text-base-content/70">Assigned Store:</span>
            <span className="font-bold text-base-content">
              {loadingMeta ? "Loading..." : storeName || "Assigned Store"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-base-content">
                Product Name *
              </span>
              <input
                type="text"
                required
                minLength={2}
                maxLength={150}
                placeholder="Organic Red Tomatoes"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input input-bordered h-11 w-full"
              />
            </label>

            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-base-content">
                Category *
              </span>
              <select
                required
                value={category}
                disabled={loadingMeta || categories.length === 0}
                onChange={(e) => setCategory(e.target.value)}
                className="select select-bordered h-11 w-full"
              >
                {categories.length === 0 ? (
                  <option value="">No active categories available</option>
                ) : (
                  categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))
                )}
              </select>
            </label>
          </div>

          <label className="flex w-full min-w-0 flex-col gap-1.5">
            <span className="text-sm font-medium text-base-content">
              Description *
            </span>
            <textarea
              required
              minLength={5}
              maxLength={2000}
              rows={3}
              placeholder="Describe freshness, origin, and packaging details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="textarea textarea-bordered min-h-24 w-full"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-base-content">
                Unit *
              </span>
              <input
                type="text"
                required
                placeholder="1 kg / 500 ml"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="input input-bordered h-11 w-full"
              />
            </label>

            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-base-content">
                Regular Price (৳) *
              </span>
              <input
                type="number"
                required
                min={0}
                step="0.01"
                value={regularPrice}
                onChange={(e) => setRegularPrice(e.target.value)}
                className="input input-bordered h-11 w-full"
              />
            </label>

            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-base-content">
                Discount Price (৳)
              </span>
              <input
                type="number"
                min={0}
                step="0.01"
                placeholder="Optional"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                className="input input-bordered h-11 w-full"
              />
              {discountPrice.trim() &&
                regularPrice.trim() &&
                Number(discountPrice) > Number(regularPrice) && (
                  <span className="text-xs text-error">
                    Must be ≤ regular price
                  </span>
                )}
            </label>

            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-base-content">
                Stock Qty *
              </span>
              <input
                type="number"
                required
                min={0}
                step={1}
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                className="input input-bordered h-11 w-full"
              />
            </label>
          </div>

          {/* Product Image Upload */}
          <div className="space-y-2">
            <span className="block text-sm font-medium text-base-content">
              Product Image Upload (JPEG, PNG, WebP, AVIF — Max 5 MB) *
            </span>
            <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-base-300 bg-base-200/50 p-4 sm:flex-row sm:items-center">
              <label className="btn btn-outline btn-sm border-base-300 gap-2">
                <ImagePlus className="h-4 w-4" />
                {imageFile ? "Change Image" : "Choose Image File"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {previewUrl ? (
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt="Selected product preview"
                    className="h-16 w-20 rounded-xl border border-base-300 object-cover"
                  />
                  <div className="text-xs text-base-content/75">
                    <p className="font-semibold">{imageFile?.name}</p>
                    <p>
                      {imageFile
                        ? `${(imageFile.size / 1024).toFixed(1)} KB`
                        : ""}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-base-content/60">
                  Image is uploaded securely via the backend Cloudinary endpoint.
                </p>
              )}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting || categories.length === 0}
              className="btn btn-primary w-full gap-2 sm:w-auto"
            >
              {submitting ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Uploading &amp; Saving...
                </>
              ) : (
                <>
                  <PlusCircle className="h-4 w-4" />
                  Add Product
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
