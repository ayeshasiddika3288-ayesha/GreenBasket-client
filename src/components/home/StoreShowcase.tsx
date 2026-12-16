"use client";

import { ArrowRight, MapPin, Store as StoreIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { ApiClientError } from "@/services/apiClient";
import { fetchStores } from "@/services/catalogService";
import type { Store } from "@/types/catalog";
import { formatStoreAddress } from "@/utilities/format";

const ORDER_STEPS = [
  {
    step: "01",
    title: "Explore Stores & Catalogs",
    text: "Browse fresh groceries across verified neighborhood stores and filter by category, price, or active offers.",
  },
  {
    step: "02",
    title: "Review & Checkout Securely",
    text: "Add preferred items to your basket, enter your delivery address, and choose Cash on Delivery or online payment.",
  },
  {
    step: "03",
    title: "Track Doorstep Delivery",
    text: "Store managers confirm and pack your order while you track live preparation and delivery updates.",
  },
] as const;

export function StoreShowcase() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const res = await fetchStores();
        if (active) {
          setStores(res.data?.stores ?? []);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Could not load partner stores."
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

  return (
    <section
      id="stores"
      className="border-t border-base-300 bg-base-100 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* How GreenBasket Works */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="mb-14 rounded-3xl border border-base-300 bg-base-200 p-6 sm:p-10"
        >
          <div className="mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Simple Ordering Flow
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-base-content">
              How GreenBasket Works
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {ORDER_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-base-300 bg-base-100 p-5"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-content">
                  {item.step}
                </span>
                <h3 className="mt-3 text-base font-bold text-base-content">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-base-content/70">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Partner Grocery Stores */}
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Verified Partners
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
              Browse Grocery Stores
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            Shop all stores
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="card border border-base-300 bg-base-100 p-6"
              >
                <div className="flex items-center gap-4">
                  <div className="skeleton h-16 w-16 rounded-2xl" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-5 w-1/2" />
                    <div className="skeleton h-4 w-3/4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Partner stores unavailable"
            message={error}
            onRetry={retry}
          />
        ) : stores.length === 0 ? (
          <EmptyState
            title="No active grocery stores found"
            description="Partner grocery stores will appear here once registered and activated in the database."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {stores.map((store) => (
              <motion.article
                key={store.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className="card h-full border border-base-300 bg-base-200/50 p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="flex items-start gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-base-300 bg-base-100">
                    {store.logo ? (
                      <SafeImage
                        src={store.logo}
                        alt={store.name}
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-primary">
                        <StoreIcon className="h-7 w-7" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-bold text-base-content">
                      {store.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-base-content/70">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="truncate">
                        {formatStoreAddress(store.address)}
                      </span>
                    </p>
                  </div>
                </div>

                <p className="mt-4 line-clamp-2 flex-1 text-sm text-base-content/75">
                  {store.description ||
                    "Quality daily groceries packed fresh for local delivery."}
                </p>

                <div className="mt-5 pt-2">
                  <Link
                    href={`/shop?store=${encodeURIComponent(store.slug)}`}
                    className="btn btn-outline btn-sm w-full border-base-300 text-base-content hover:border-primary hover:bg-primary hover:text-primary-content"
                  >
                    Browse Store Products
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
