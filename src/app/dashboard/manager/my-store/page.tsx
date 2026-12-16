"use client";

import { MapPin, Phone, PlusCircle, Store as StoreIcon } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import {
  fetchManagerProducts,
  fetchManagerStore,
  updateManagerStoreRequest,
} from "@/services/managerService";
import type { ManagerProduct, ManagerStore } from "@/types/manager";
import { formatPrice, formatStoreAddress } from "@/utilities/format";

export default function ManagerMyStorePage() {
  const { showToast } = useToast();

  const [store, setStore] = useState<ManagerStore | null>(null);
  const [products, setProducts] = useState<ManagerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [logo, setLogo] = useState("");
  const [street, setStreet] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const [storeRes, productsRes] = await Promise.all([
          fetchManagerStore(),
          fetchManagerProducts({ limit: 8 }),
        ]);

        const loadedStore = storeRes.data?.store ?? null;
        if (active && loadedStore) {
          setStore(loadedStore);
          setName(loadedStore.name);
          setDescription(loadedStore.description || "");
          setLogo(loadedStore.logo || "");
          setStreet(loadedStore.address?.street || "");
          setArea(loadedStore.address?.area || "");
          setCity(loadedStore.address?.city || "");
          setPhone(loadedStore.contact?.phone || "");
          setEmail(loadedStore.contact?.email || "");
          setProducts(productsRes.data?.products ?? []);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to load your assigned store."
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);

    try {
      const res = await updateManagerStoreRequest({
        name: name.trim(),
        description: description.trim(),
        logo: logo.trim(),
        address: {
          street: street.trim(),
          area: area.trim(),
          city: city.trim(),
        },
        contact: {
          phone: phone.trim(),
          email: email.trim(),
        },
      });
      if (res.data?.store) {
        setStore(res.data.store);
      }
      showToast("Store details updated successfully.", "success");
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Failed to update store details.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-44 w-full rounded-3xl" />
        <div className="skeleton h-80 w-full rounded-3xl" />
      </div>
    );
  }

  if (error || !store) {
    return (
      <ErrorState
        title="Assigned store unavailable"
        message={error || "Could not load store information."}
        onRetry={retry}
      />
    );
  }

  return (
    <div className="space-y-8">
      {/* Store Summary Banner */}
      <div className="card border border-base-300 bg-base-100 p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-base-300 bg-base-200">
              {store.logo ? (
                <SafeImage
                  src={store.logo}
                  alt={store.name}
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-primary">
                  <StoreIcon className="h-8 w-8" />
                </div>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold tracking-tight">
                  {store.name}
                </h1>
                <span
                  className={`badge badge-sm font-semibold ${
                    store.isActive ? "badge-success" : "badge-error"
                  }`}
                >
                  {store.isActive ? "Active" : "Inactive (Admin Controlled)"}
                </span>
              </div>
              <p className="mt-1 text-sm text-base-content/75">
                {store.description || "No store description provided yet."}
              </p>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-base-content/70">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-primary" />
                  {formatStoreAddress(store.address)}
                </span>
                {store.contact?.phone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5 text-primary" />
                    {store.contact.phone}
                  </span>
                )}
              </div>
            </div>
          </div>

          <Link
            href="/dashboard/manager/add-product"
            className="btn btn-primary btn-sm gap-1.5"
          >
            <PlusCircle className="h-4 w-4" />
            Add Product
          </Link>
        </div>
      </div>

      {/* Edit Safe Store Fields */}
      <section className="card border border-base-300 bg-base-100 p-6 shadow-xs sm:p-8">
        <div className="mb-5">
          <h2 className="text-lg font-bold">Update Store Information</h2>
          <p className="text-xs text-base-content/65">
            Store activation status and manager ownership are controlled by
            Administrators only.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label pb-1">
                <span className="label-text font-medium">Store Name</span>
              </span>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input input-bordered"
              />
            </label>

            <label className="form-control">
              <span className="label pb-1">
                <span className="label-text font-medium">Store Logo URL</span>
              </span>
              <input
                type="url"
                placeholder="https://..."
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
                className="input input-bordered"
              />
            </label>
          </div>

          <label className="form-control w-full">
            <span className="label pb-1">
              <span className="label-text font-medium">Description</span>
            </span>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="textarea textarea-bordered"
            />
          </label>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="form-control">
              <span className="label pb-1">
                <span className="label-text font-medium">Street</span>
              </span>
              <input
                type="text"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                className="input input-bordered"
              />
            </label>
            <label className="form-control">
              <span className="label pb-1">
                <span className="label-text font-medium">Area</span>
              </span>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="input input-bordered"
              />
            </label>
            <label className="form-control">
              <span className="label pb-1">
                <span className="label-text font-medium">City</span>
              </span>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="input input-bordered"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="form-control">
              <span className="label pb-1">
                <span className="label-text font-medium">Contact Phone</span>
              </span>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input input-bordered"
              />
            </label>
            <label className="form-control">
              <span className="label pb-1">
                <span className="label-text font-medium">Contact Email</span>
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input input-bordered"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn btn-primary btn-sm"
          >
            {saving ? "Saving..." : "Save Store Info"}
          </button>
        </form>
      </section>

      {/* Assigned Store Products Snapshot */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Assigned Store Products</h2>
          <Link
            href="/dashboard/manager/products"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Manage all products →
          </Link>
        </div>

        {products.length === 0 ? (
          <EmptyState
            title="No products in your store yet"
            description="Start building your store catalog by adding your first grocery product."
            action={
              <Link
                href="/dashboard/manager/add-product"
                className="btn btn-primary btn-sm"
              >
                Add First Product
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((item) => (
              <div
                key={item.id}
                className="card border border-base-300 bg-base-100 p-4 shadow-xs"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-base-200">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="object-cover"
                  />
                </div>
                <div className="mt-3 space-y-1">
                  <h3 className="line-clamp-1 font-bold text-base-content">
                    {item.name}
                  </h3>
                  <p className="text-xs text-base-content/65">
                    {item.category?.name} • {item.unit}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-bold text-primary">
                      {formatPrice(item.effectivePrice)}
                    </span>
                    <span className="badge badge-sm badge-ghost">
                      Stock: {item.stockQuantity}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
