"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import {
  CategoryCardSkeleton,
  EmptyState,
  ErrorState,
} from "@/components/ui/StateFeedback";
import { ApiClientError } from "@/services/apiClient";
import { fetchCategories } from "@/services/catalogService";
import type { Category } from "@/types/catalog";

export function CategoryShowcase() {
  const [categories, setCategories] = useState<Category[]>([]);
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
        const res = await fetchCategories();
        if (active) {
          setCategories(res.data?.categories ?? []);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Could not load grocery categories."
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
      id="categories"
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16"
    >
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.4 }}
        className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"
      >
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-primary">
            Curated Aisles
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
            Shop by Category
          </h2>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          Explore full catalog
          <ArrowRight className="h-4 w-4" />
        </Link>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <CategoryCardSkeleton key={idx} />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Categories unavailable"
          message={error}
          onRetry={retry}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories published yet"
          description="Active grocery categories from the database will appear here once added."
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => (
            <motion.div
              key={cat.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
            >
              <Link
                href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                className="card h-full border border-base-300 bg-base-100 p-3 shadow-xs transition-shadow hover:border-primary/40 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-base-200">
                  <SafeImage
                    src={cat.image}
                    alt={cat.name}
                    className="object-cover"
                  />
                </div>
                <div className="mt-3 space-y-1 px-1">
                  <h3 className="line-clamp-1 text-sm font-bold text-base-content">
                    {cat.name}
                  </h3>
                  <p className="line-clamp-2 text-xs text-base-content/65">
                    {cat.description || "Fresh aisle essentials"}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </section>
  );
}
