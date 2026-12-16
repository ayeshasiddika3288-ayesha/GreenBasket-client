"use client";

import { ArrowRight, Tag } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  EmptyState,
  ErrorState,
  ProductCardSkeleton,
} from "@/components/ui/StateFeedback";
import { ApiClientError } from "@/services/apiClient";
import { fetchOfferProducts } from "@/services/catalogService";
import type { Product } from "@/types/catalog";
import { formatPrice } from "@/utilities/format";

export function SpecialOffersSection() {
  const [offers, setOffers] = useState<Product[]>([]);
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
        const res = await fetchOfferProducts(6);
        if (active) {
          setOffers(res.data?.products ?? []);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Could not load special offers."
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
      id="offers"
      className="border-y border-base-300 bg-base-100 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
        >
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent">
              <Tag className="h-3.5 w-3.5" />
              Active Store Discounts
            </span>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
              Special Offers
            </h2>
          </div>
          <Link
            href="/shop?onOffer=true"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            See all discounted items
            <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <ProductCardSkeleton key={idx} />
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Special offers unavailable"
            message={error}
            onRetry={retry}
          />
        ) : offers.length === 0 ? (
          <EmptyState
            title="No active special offers right now"
            description="Discounted grocery items will appear here whenever partner stores run active markdowns."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((item) => {
              const savings = item.regularPrice - item.effectivePrice;
              return (
                <motion.article
                  key={item.id}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="card h-full flex flex-col overflow-hidden border border-amber-200 bg-base-200/60 shadow-xs transition-shadow hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-base-200">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      className="object-cover"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="badge badge-accent font-bold shadow-xs">
                        Save {item.discountPercentage}% ({formatPrice(savings)} off)
                      </span>
                    </div>
                  </div>

                  <div className="card-body flex flex-1 flex-col gap-2.5 p-5">
                    <div className="flex items-center justify-between text-xs text-base-content/70">
                      <span className="font-semibold text-primary">
                        {item.store?.name || "Partner Store"}
                      </span>
                      <span>{item.unit}</span>
                    </div>

                    <h3 className="line-clamp-2 text-lg font-bold text-base-content">
                      {item.name}
                    </h3>

                    <div className="mt-auto pt-3">
                      <div className="mb-3 flex items-baseline gap-2.5">
                        <span className="text-xl font-extrabold text-primary">
                          {formatPrice(item.effectivePrice)}
                        </span>
                        <span className="text-sm text-base-content/50 line-through">
                          {formatPrice(item.regularPrice)}
                        </span>
                      </div>

                      <Link
                        href={`/products/${item.id}`}
                        className="btn btn-primary btn-sm w-full gap-2"
                      >
                        Shop Now
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
