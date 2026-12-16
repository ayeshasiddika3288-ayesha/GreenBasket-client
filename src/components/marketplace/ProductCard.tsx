"use client";

import { ShoppingCart, Store as StoreIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SafeImage } from "@/components/ui/SafeImage";
import { useAuth } from "@/providers/AuthProvider";
import { useCart } from "@/providers/CartProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import type { Product } from "@/types/catalog";
import { formatPrice } from "@/utilities/format";

interface ProductCardProps {
  product: Product;
  showAddToCart?: boolean;
}

export function ProductCard({
  product,
  showAddToCart = true,
}: ProductCardProps) {
  const { user, isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const router = useRouter();
  const [adding, setAdding] = useState(false);

  const handleAddToCart = async () => {
    if (!product.inStock || adding) return;

    if (!isAuthenticated) {
      showToast("Please log in to add items to your cart.", "info");
      const redirectTarget = encodeURIComponent(`/products/${product.id}`);
      router.push(`/login?redirect=${redirectTarget}`);
      return;
    }

    if (user?.role !== "customer") {
      showToast("Switch to a Customer account to add items to cart.", "info");
      return;
    }

    setAdding(true);
    try {
      await addToCart(product.id, 1);
      showToast(`Added "${product.name}" to your cart.`, "success");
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

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="card h-full flex flex-col overflow-hidden border border-base-300 bg-base-100 shadow-xs transition-shadow hover:shadow-md"
    >
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden bg-base-200"
      >
        <SafeImage
          src={product.image}
          alt={product.name}
          className="object-cover transition-transform duration-300 hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.hasDiscount && (
            <span className="badge badge-accent font-bold shadow-xs">
              -{product.discountPercentage}%
            </span>
          )}
          <span
            className={`badge font-semibold shadow-xs ${
              product.inStock ? "badge-success" : "badge-error"
            }`}
          >
            {product.inStock ? "In Stock" : "Out of Stock"}
          </span>
        </div>
      </Link>

      <div className="card-body flex flex-1 flex-col gap-2.5 p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="badge badge-ghost badge-sm font-medium text-primary">
            {product.category?.name || "Groceries"}
          </span>
          <span className="font-medium text-base-content/65">
            {product.unit}
          </span>
        </div>

        <Link
          href={`/products/${product.id}`}
          className="line-clamp-2 text-base font-bold leading-snug text-base-content transition-colors hover:text-primary"
        >
          {product.name}
        </Link>

        {product.store && (
          <p className="inline-flex items-center gap-1.5 text-xs text-base-content/70">
            <StoreIcon className="h-3.5 w-3.5 shrink-0 text-primary/80" />
            <span className="truncate">{product.store.name}</span>
          </p>
        )}

        <div className="mt-auto pt-3">
          <div className="mb-3 flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-primary">
              {formatPrice(product.effectivePrice)}
            </span>
            {product.hasDiscount && (
              <span className="text-sm text-base-content/50 line-through">
                {formatPrice(product.regularPrice)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/products/${product.id}`}
              className="btn btn-outline btn-sm flex-1 border-base-300 text-base-content hover:border-primary hover:bg-primary hover:text-primary-content"
            >
              View Details
            </Link>
            {showAddToCart && (
              <button
                type="button"
                disabled={!product.inStock || adding}
                onClick={handleAddToCart}
                aria-label={`Add ${product.name} to cart`}
                className="btn btn-primary btn-sm gap-1.5"
              >
                {adding ? (
                  <span className="loading loading-spinner loading-xs" />
                ) : (
                  <ShoppingCart className="h-4 w-4" />
                )}
                <span className="hidden sm:inline">Add</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
