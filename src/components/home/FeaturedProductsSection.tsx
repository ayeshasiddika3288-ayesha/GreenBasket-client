"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ProductCard } from "@/components/marketplace/ProductCard";
import {
  EmptyState,
  ErrorState,
  ProductCardSkeleton,
} from "@/components/ui/StateFeedback";
import { ApiClientError } from "@/services/apiClient";
import { fetchFeaturedProducts } from "@/services/catalogService";
import type { Product } from "@/types/catalog";

export function FeaturedProductsSection() {
  const [products, setProducts] = useState<Product[]>([]);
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
        const res = await fetchFeaturedProducts(8);
        if (active) {
          setProducts(res.data?.products ?? []);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Could not load featured products."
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
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4 }}
        className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
      >
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            Fresh Picks
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
            Featured Products
          </h2>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          View all products
          <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Featured products unavailable"
          message={error}
          onRetry={retry}
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="No featured products available"
          description="Products from active grocery stores will display here once the catalog is populated."
          action={
            <Link href="/shop" className="btn btn-primary btn-sm">
              Open Shop
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} showAddToCart />
          ))}
        </div>
      )}
    </section>
  );
}
