"use client";

import {
  ChevronLeft,
  ChevronRight,
  Filter,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ProductCard } from "@/components/marketplace/ProductCard";
import {
  EmptyState,
  ErrorState,
  ProductCardSkeleton,
} from "@/components/ui/StateFeedback";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import {
  fetchCategories,
  fetchProducts,
  fetchStores,
} from "@/services/catalogService";
import type {
  AvailabilityFilter,
  Category,
  PaginationMeta,
  Product,
  ProductSortOption,
  Store,
} from "@/types/catalog";

const DEFAULT_LIMIT = 12;

export function ShopMarketplace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const currentSearch = searchParams.get("search") || "";
  const currentCategory = searchParams.get("category") || "";
  const currentStore = searchParams.get("store") || "";
  const currentMinPrice = searchParams.get("minPrice") || "";
  const currentMaxPrice = searchParams.get("maxPrice") || "";
  const currentAvailability = (searchParams.get("availability") ||
    "all") as AvailabilityFilter;
  const currentOnOffer = searchParams.get("onOffer") === "true";
  const currentSort = (searchParams.get("sort") ||
    "newest") as ProductSortOption;
  const currentPage = Math.max(
    1,
    Number.parseInt(searchParams.get("page") || "1", 10) || 1
  );

  const [searchInput, setSearchInput] = useState(currentSearch);
  const [minPriceInput, setMinPriceInput] = useState(currentMinPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(currentMaxPrice);
  const [syncedQuery, setSyncedQuery] = useState({
    search: currentSearch,
    minPrice: currentMinPrice,
    maxPrice: currentMaxPrice,
  });

  if (
    syncedQuery.search !== currentSearch ||
    syncedQuery.minPrice !== currentMinPrice ||
    syncedQuery.maxPrice !== currentMaxPrice
  ) {
    setSyncedQuery({
      search: currentSearch,
      minPrice: currentMinPrice,
      maxPrice: currentMaxPrice,
    });
    setSearchInput(currentSearch);
    setMinPriceInput(currentMinPrice);
    setMaxPriceInput(currentMaxPrice);
  }

  const [categories, setCategories] = useState<Category[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    currentPage: 1,
    totalPages: 0,
    totalProducts: 0,
    limit: DEFAULT_LIMIT,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const updateQueryParams = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(updates)) {
        if (!value) {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }

      if (resetPage && !("page" in updates)) {
        next.delete("page");
      }

      const qs = next.toString();
      router.push(qs ? `/shop?${qs}` : "/shop", { scroll: false });
    },
    [router, searchParams]
  );

  // Debounce search query changes
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === currentSearch) return;
    const timer = setTimeout(() => {
      updateQueryParams({ search: trimmed || null });
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, currentSearch, updateQueryParams]);

  // Load filter metadata (categories & stores)
  useEffect(() => {
    let active = true;

    const loadFilters = async () => {
      try {
        const [catRes, storeRes] = await Promise.all([
          fetchCategories(),
          fetchStores(),
        ]);
        if (active) {
          setCategories(catRes.data?.categories ?? []);
          setStores(storeRes.data?.stores ?? []);
        }
      } catch {
        // Filter options will remain empty if catalog API is unreachable; product error state handles retry.
      }
    };

    void loadFilters();
    return () => {
      active = false;
    };
  }, [reloadTick]);

  // Load products based on URL query state
  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      setLoading(true);
      try {
        const res = await fetchProducts({
          search: currentSearch,
          category: currentCategory,
          store: currentStore,
          minPrice: currentMinPrice,
          maxPrice: currentMaxPrice,
          availability: currentAvailability,
          onOffer: currentOnOffer,
          sort: currentSort,
          page: currentPage,
          limit: DEFAULT_LIMIT,
        });

        if (active) {
          setProducts(res.data?.products ?? []);
          setPagination(
            res.data?.pagination ?? {
              currentPage,
              totalPages: 0,
              totalProducts: 0,
              limit: DEFAULT_LIMIT,
            }
          );
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Failed to fetch products from the marketplace."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadProducts();
    return () => {
      active = false;
    };
  }, [
    currentSearch,
    currentCategory,
    currentStore,
    currentMinPrice,
    currentMaxPrice,
    currentAvailability,
    currentOnOffer,
    currentSort,
    currentPage,
    reloadTick,
  ]);

  const hasActiveFilters = useMemo(
    () =>
      Boolean(
        currentSearch ||
          currentCategory ||
          currentStore ||
          currentMinPrice ||
          currentMaxPrice ||
          currentAvailability !== "all" ||
          currentOnOffer ||
          currentSort !== "newest"
      ),
    [
      currentSearch,
      currentCategory,
      currentStore,
      currentMinPrice,
      currentMaxPrice,
      currentAvailability,
      currentOnOffer,
      currentSort,
    ]
  );

  const clearAllFilters = () => {
    setSearchInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
    router.push("/shop");
  };

  const applyPriceRange = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    const minStr = minPriceInput.trim();
    const maxStr = maxPriceInput.trim();
    if (minStr && maxStr && Number(minStr) > Number(maxStr)) {
      showToast("Minimum price cannot exceed maximum price.", "error");
      return;
    }
    updateQueryParams({
      minPrice: minStr || null,
      maxPrice: maxStr || null,
    });
  };

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    for (let i = 1; i <= pagination.totalPages; i += 1) {
      pages.push(i);
    }
    return pages;
  }, [pagination.totalPages]);

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
      {/* Header & Top Search/Sort Bar */}
      <div className="mb-8 rounded-3xl border border-base-300 bg-base-100 p-6 shadow-xs">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              GreenBasket Marketplace
            </span>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-base-content sm:text-3xl">
              Fresh Groceries Shop
            </h1>
            <p className="mt-1 text-sm text-base-content/70">
              Search and filter live products across partner neighborhood stores.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="input input-bordered flex w-full items-center gap-2 sm:w-72">
              <Search className="h-4 w-4 text-base-content/50" />
              <input
                type="text"
                aria-label="Search grocery products"
                placeholder="Search tomatoes, milk, rice..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="grow"
              />
              {searchInput && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchInput("");
                    if (currentSearch) updateQueryParams({ search: null });
                  }}
                  className="btn btn-ghost btn-xs btn-circle"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>

            <select
              aria-label="Sort products"
              value={currentSort}
              onChange={(e) =>
                updateQueryParams({ sort: e.target.value || "newest" })
              }
              className="select select-bordered w-full sm:w-48"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="discount_desc">Biggest Discount</option>
              <option value="name_asc">Name: A to Z</option>
            </select>

            <button
              type="button"
              aria-expanded={mobileFiltersOpen}
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="btn btn-outline border-base-300 gap-2 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 ${
            mobileFiltersOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div className="sticky top-24 space-y-5 rounded-3xl border border-base-300 bg-base-100 p-5 shadow-xs">
            <div className="flex items-center justify-between border-b border-base-300 pb-3">
              <h2 className="inline-flex items-center gap-2 text-base font-bold">
                <Filter className="h-4 w-4 text-primary" />
                Filters
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="btn btn-ghost btn-xs gap-1 text-error"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
            </div>

            {/* Category Filter */}
            <div className="space-y-1.5">
              <label
                htmlFor="shop-category-filter"
                className="block text-xs font-bold uppercase tracking-wider text-base-content/70"
              >
                Category
              </label>
              <select
                id="shop-category-filter"
                value={currentCategory}
                onChange={(e) =>
                  updateQueryParams({ category: e.target.value || null })
                }
                className="select select-bordered select-sm w-full"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Store Filter */}
            <div className="space-y-1.5">
              <label
                htmlFor="shop-store-filter"
                className="block text-xs font-bold uppercase tracking-wider text-base-content/70"
              >
                Grocery Store
              </label>
              <select
                id="shop-store-filter"
                value={currentStore}
                onChange={(e) =>
                  updateQueryParams({ store: e.target.value || null })
                }
                className="select select-bordered select-sm w-full"
              >
                <option value="">All Stores</option>
                {stores.map((store) => (
                  <option key={store.id} value={store.slug}>
                    {store.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Availability Filter */}
            <div className="space-y-1.5">
              <label
                htmlFor="shop-availability-filter"
                className="block text-xs font-bold uppercase tracking-wider text-base-content/70"
              >
                Availability
              </label>
              <select
                id="shop-availability-filter"
                value={currentAvailability}
                onChange={(e) =>
                  updateQueryParams({
                    availability:
                      e.target.value === "all" ? null : e.target.value,
                  })
                }
                className="select select-bordered select-sm w-full"
              >
                <option value="all">All Availability</option>
                <option value="in_stock">In Stock Only</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>

            {/* Price Range */}
            <form onSubmit={applyPriceRange} className="space-y-2">
              <span className="block text-xs font-bold uppercase tracking-wider text-base-content/70">
                Price Range (৳)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  placeholder="Min"
                  aria-label="Minimum price"
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                  className="input input-bordered input-sm w-full"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Max"
                  aria-label="Maximum price"
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                  className="input input-bordered input-sm w-full"
                />
              </div>
              <button
                type="submit"
                className="btn btn-outline btn-xs w-full border-base-300"
              >
                Apply Price Range
              </button>
            </form>

            {/* Special Offers Toggle */}
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-base-300 bg-base-200/70 px-3 py-2.5">
              <span className="text-sm font-medium">Special Offers Only</span>
              <input
                type="checkbox"
                checked={currentOnOffer}
                onChange={(e) =>
                  updateQueryParams({
                    onOffer: e.target.checked ? "true" : null,
                  })
                }
                className="toggle toggle-primary toggle-sm"
              />
            </label>
          </div>
        </aside>

        {/* Product Grid & Pagination */}
        <section className="lg:col-span-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm text-base-content/70">
            <span>
              {loading
                ? "Loading grocery catalog..."
                : `Showing ${products.length} of ${pagination.totalProducts} products`}
            </span>
            {pagination.totalPages > 0 && !loading && (
              <span>
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
            )}
          </div>

          {hasActiveFilters && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {currentSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    updateQueryParams({ search: null });
                  }}
                  className="badge badge-outline gap-1 px-2.5 py-2.5 text-xs"
                >
                  Search: &ldquo;{currentSearch}&rdquo;
                  <X className="h-3 w-3" />
                </button>
              )}
              {currentCategory && (
                <button
                  type="button"
                  onClick={() => updateQueryParams({ category: null })}
                  className="badge badge-outline gap-1 px-2.5 py-2.5 text-xs"
                >
                  Category:{" "}
                  {categories.find((c) => c.slug === currentCategory)?.name ||
                    currentCategory}
                  <X className="h-3 w-3" />
                </button>
              )}
              {currentStore && (
                <button
                  type="button"
                  onClick={() => updateQueryParams({ store: null })}
                  className="badge badge-outline gap-1 px-2.5 py-2.5 text-xs"
                >
                  Store:{" "}
                  {stores.find((s) => s.slug === currentStore)?.name ||
                    currentStore}
                  <X className="h-3 w-3" />
                </button>
              )}
              {(currentMinPrice || currentMaxPrice) && (
                <button
                  type="button"
                  onClick={() => {
                    setMinPriceInput("");
                    setMaxPriceInput("");
                    updateQueryParams({ minPrice: null, maxPrice: null });
                  }}
                  className="badge badge-outline gap-1 px-2.5 py-2.5 text-xs"
                >
                  Price: ৳{currentMinPrice || "0"} – ৳{currentMaxPrice || "∞"}
                  <X className="h-3 w-3" />
                </button>
              )}
              {currentAvailability !== "all" && (
                <button
                  type="button"
                  onClick={() => updateQueryParams({ availability: null })}
                  className="badge badge-outline gap-1 px-2.5 py-2.5 text-xs"
                >
                  {currentAvailability === "in_stock"
                    ? "In Stock Only"
                    : "Out of Stock"}
                  <X className="h-3 w-3" />
                </button>
              )}
              {currentOnOffer && (
                <button
                  type="button"
                  onClick={() => updateQueryParams({ onOffer: null })}
                  className="badge badge-accent badge-soft gap-1 px-2.5 py-2.5 text-xs font-semibold"
                >
                  Special Offers
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ProductCardSkeleton key={idx} />
              ))}
            </div>
          ) : error ? (
            <ErrorState
              title="Unable to load products"
              message={error}
              onRetry={() => setReloadTick((t) => t + 1)}
            />
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching products found"
              description={
                hasActiveFilters
                  ? "Try clearing or adjusting your search keywords, category, store, or price range."
                  : "Products will appear here once stores populate the grocery catalog."
              }
              action={
                hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="btn btn-primary btn-sm"
                  >
                    Clear All Filters
                  </button>
                ) : undefined
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    showAddToCart
                  />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <nav
                  aria-label="Catalog pagination"
                  className="mt-10 flex flex-wrap items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={pagination.currentPage <= 1}
                    onClick={() =>
                      updateQueryParams(
                        { page: String(pagination.currentPage - 1) },
                        false
                      )
                    }
                    className="btn btn-outline btn-sm border-base-300 gap-1"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>

                  {pageNumbers.map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() =>
                        updateQueryParams({ page: String(pageNum) }, false)
                      }
                      className={`btn btn-sm ${
                        pageNum === pagination.currentPage
                          ? "btn-primary"
                          : "btn-outline border-base-300"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={pagination.currentPage >= pagination.totalPages}
                    onClick={() =>
                      updateQueryParams(
                        { page: String(pagination.currentPage + 1) },
                        false
                      )
                    }
                    className="btn btn-outline btn-sm border-base-300 gap-1"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
