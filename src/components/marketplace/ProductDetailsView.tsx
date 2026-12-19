"use client";

import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Minus,
  PackageX,
  Phone,
  Plus,
  ShoppingCart,
  Store as StoreIcon,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useAuth } from "@/providers/AuthProvider";
import { useCart } from "@/providers/CartProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import { fetchProductById } from "@/services/catalogService";
import type { Product } from "@/types/catalog";
import { formatPrice, formatStoreAddress } from "@/utilities/format";

export function ProductDetailsView({ productId }: { productId: string }) {
  const { user, isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundError, setNotFoundError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setNotFoundError(false);
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const res = await fetchProductById(productId);
        if (active) {
          setProduct(res.data?.product ?? null);
          setError(null);
          setNotFoundError(false);
        }
      } catch (err) {
        if (active) {
          if (
            err instanceof ApiClientError &&
            (err.status === 400 || err.status === 404)
          ) {
            setNotFoundError(true);
          } else {
            setError(
              err instanceof ApiClientError
                ? err.message
                : "Could not load product details."
            );
          }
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
  }, [productId, reloadTick]);

  const handleAddToCart = async () => {
    if (!product || !product.inStock || adding) return;

    if (!isAuthenticated) {
      showToast("Please log in to add this item to your cart.", "info");
      router.push(
        `/login?redirect=${encodeURIComponent(`/products/${product.id}`)}`
      );
      return;
    }

    if (user?.role !== "customer") {
      showToast("Switch to a Customer account to add items to cart.", "info");
      return;
    }

    setAdding(true);
    try {
      await addToCart(product.id, quantity);
      showToast(
        `Added ${quantity} × "${product.name}" to your shopping cart.`,
        "success"
      );
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Could not add item to cart.",
        "error"
      );
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 rounded-3xl border border-base-300 bg-base-100 p-6 sm:p-10 lg:grid-cols-12">
          <div className="skeleton aspect-[4/3] w-full rounded-2xl lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <div className="skeleton h-6 w-32" />
            <div className="skeleton h-9 w-3/4" />
            <div className="skeleton h-20 w-full" />
            <div className="skeleton h-10 w-44" />
            <div className="skeleton h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (notFoundError) {
    return (
      <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6">
        <EmptyState
          title="Product not found"
          description="The requested grocery item does not exist, has an invalid identifier, or is currently unavailable."
          action={
            <Link href="/shop" className="btn btn-primary btn-sm gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Shop
            </Link>
          }
        />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6">
        <ErrorState
          title="Unable to load product"
          message={error || "Unexpected error loading product details."}
          onRetry={retry}
        />
      </div>
    );
  }

  const maxOrderQty = Math.max(1, product.stockQuantity);

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm"
      >
        <div className="breadcrumbs py-0 text-xs text-base-content/70 sm:text-sm">
          <ul>
            <li>
              <Link href="/">Home</Link>
            </li>
            <li>
              <Link href="/shop">Shop</Link>
            </li>
            {product.category && (
              <li>
                <Link
                  href={`/shop?category=${encodeURIComponent(product.category.slug)}`}
                >
                  {product.category.name}
                </Link>
              </li>
            )}
            <li className="font-semibold text-base-content">{product.name}</li>
          </ul>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-base-content/75 hover:text-primary sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shop
        </Link>
      </nav>

      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-base-300 bg-base-100 p-6 shadow-xs sm:p-10 lg:grid-cols-12">
        {/* Product Image */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-base-300 bg-base-200">
            <SafeImage
              src={product.image}
              alt={product.name}
              priority
              className="object-cover"
            />
            {product.hasDiscount && (
              <span className="badge badge-accent badge-lg absolute top-4 left-4 gap-1 font-bold shadow-sm">
                <Tag className="h-3.5 w-3.5" />-{product.discountPercentage}%
                OFF
              </span>
            )}
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            {product.category && (
              <Link
                href={`/shop?category=${encodeURIComponent(product.category.slug)}`}
                className="badge badge-primary badge-soft font-semibold"
              >
                {product.category.name}
              </Link>
            )}
            <span className="badge badge-ghost font-medium">
              Unit: {product.unit}
            </span>
            {product.inStock ? (
              <span className="badge badge-success gap-1 font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5" />
                In Stock ({product.stockQuantity} left)
              </span>
            ) : (
              <span className="badge badge-error gap-1 font-semibold">
                <PackageX className="h-3.5 w-3.5" />
                Out of Stock
              </span>
            )}
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-base-content sm:text-4xl">
            {product.name}
          </h1>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold text-primary">
              {formatPrice(product.effectivePrice)}
            </span>
            {product.hasDiscount && (
              <>
                <span className="text-lg text-base-content/50 line-through">
                  {formatPrice(product.regularPrice)}
                </span>
                <span className="badge badge-accent badge-soft font-bold">
                  Save {formatPrice(product.regularPrice - product.effectivePrice)}
                </span>
              </>
            )}
          </div>

          <p className="text-sm leading-relaxed text-base-content/80 sm:text-base">
            {product.description}
          </p>

          {/* Quantity & Add to Cart */}
          <div className="flex flex-wrap items-center gap-3 border-y border-base-300 py-5">
            <div className="join border border-base-300">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={!product.inStock || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="btn join-item btn-ghost btn-sm"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="join-item flex min-w-12 items-center justify-center px-3 text-sm font-bold">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={!product.inStock || quantity >= maxOrderQty}
                onClick={() =>
                  setQuantity((q) => Math.min(maxOrderQty, q + 1))
                }
                className="btn join-item btn-ghost btn-sm"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.inStock || adding}
              onClick={handleAddToCart}
              className="btn btn-primary flex-1 gap-2"
            >
              {adding ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
              {product.inStock
                ? adding
                  ? "Adding..."
                  : isAuthenticated
                    ? `Add to Cart • ${formatPrice(product.effectivePrice * quantity)}`
                    : "Login to Add to Cart"
                : "Currently Unavailable"}
            </button>
          </div>

          {/* Store Card */}
          {product.store && (
            <div className="rounded-2xl border border-base-300 bg-base-200/70 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-base-content/60">
                    Sold &amp; Fulfilled By
                  </p>
                  <h2 className="inline-flex items-center gap-2 text-base font-bold text-base-content">
                    <StoreIcon className="h-4 w-4 text-primary" />
                    {product.store.name}
                  </h2>
                  <p className="flex items-center gap-1.5 text-xs text-base-content/70">
                    <MapPin className="h-3.5 w-3.5 text-primary/80" />
                    {formatStoreAddress(product.store.address)}
                  </p>
                  {product.store.contact?.phone && (
                    <p className="flex items-center gap-1.5 text-xs text-base-content/70">
                      <Phone className="h-3.5 w-3.5 text-primary/80" />
                      {product.store.contact.phone}
                    </p>
                  )}
                </div>
                <Link
                  href={`/shop?store=${encodeURIComponent(product.store.slug)}`}
                  className="btn btn-outline btn-xs border-base-300"
                >
                  View Store
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
