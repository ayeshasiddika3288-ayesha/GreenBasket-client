"use client";

import {
  AlertTriangle,
  ArrowRight,
  Minus,
  Plus,
  ShoppingCart,
  Store as StoreIcon,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useCart } from "@/providers/CartProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import { formatPrice } from "@/utilities/format";

export default function CustomerCartPage() {
  const {
    cart,
    isLoading,
    error,
    refreshCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { showToast } = useToast();

  const [busyProductId, setBusyProductId] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearing, setClearing] = useState(false);

  const handleQuantityChange = async (productId: string, nextQty: number) => {
    if (nextQty < 1) return;
    setBusyProductId(productId);
    try {
      await updateQuantity(productId, nextQty);
      showToast("Cart quantity updated.", "success");
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Could not update quantity.",
        "error"
      );
    } finally {
      setBusyProductId(null);
    }
  };

  const handleRemoveItem = async (productId: string, name: string) => {
    setBusyProductId(productId);
    try {
      await removeItem(productId);
      showToast(`Removed "${name}" from cart.`, "info");
    } catch (err) {
      showToast(
        err instanceof ApiClientError ? err.message : "Failed to remove item.",
        "error"
      );
    } finally {
      setBusyProductId(null);
    }
  };

  const handleClearCart = async () => {
    setClearing(true);
    try {
      await clearCart();
      showToast("Shopping cart cleared.", "info");
      setConfirmClearOpen(false);
    } catch (err) {
      showToast(
        err instanceof ApiClientError ? err.message : "Failed to clear cart.",
        "error"
      );
    } finally {
      setClearing(false);
    }
  };

  if (isLoading && cart.items.length === 0) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-10 w-52" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="skeleton h-72 rounded-3xl lg:col-span-8" />
          <div className="skeleton h-72 rounded-3xl lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Unable to load your cart"
        message={error}
        onRetry={() => void refreshCart()}
      />
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold tracking-tight">My Cart</h1>
        <EmptyState
          title="Your shopping cart is empty"
          description="Explore fresh groceries from local stores and add items to your basket."
          action={
            <Link href="/shop" className="btn btn-primary btn-sm gap-2">
              <ShoppingCart className="h-4 w-4" />
              Browse Groceries
            </Link>
          }
        />
      </div>
    );
  }

  const { summary, storeGroups } = cart;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">My Cart</h1>
          <p className="text-sm text-base-content/70">
            {summary.totalItemsCount} item(s) across {summary.storeCount}{" "}
            {summary.storeCount === 1 ? "store" : "stores"}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/shop"
            className="btn btn-outline btn-sm border-base-300 bg-base-100"
          >
            Continue Shopping
          </Link>
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="btn btn-outline btn-error btn-sm gap-1.5"
          >
            <Trash2 className="h-4 w-4" />
            Clear Cart
          </button>
        </div>
      </div>

      {summary.hasUnavailableItems && (
        <div role="alert" className="alert alert-warning text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            One or more items in your cart are unavailable or exceed current
            stock. Adjust quantities or remove unavailable items before
            proceeding to checkout.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Store-grouped Cart Items */}
        <div className="space-y-5 lg:col-span-8">
          {storeGroups.map((group) => (
            <section
              key={group.storeId}
              className="card border border-base-300 bg-base-100 shadow-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 bg-base-200/50 px-5 py-3.5">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-base-content">
                  <StoreIcon className="h-4 w-4 text-primary" />
                  {group.storeName}
                </span>
                <span className="text-xs text-base-content/65">
                  Delivery:{" "}
                  {group.deliveryCharge === 0
                    ? "Free"
                    : formatPrice(group.deliveryCharge)}
                </span>
              </div>

              <div className="divide-y divide-base-300">
                {group.items.map((item) => {
                  const busy = busyProductId === item.productId;
                  return (
                    <div
                      key={item.productId}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-base-300 bg-base-200">
                          <SafeImage
                            src={item.image}
                            alt={item.name}
                            className="object-cover"
                          />
                        </div>
                        <div className="space-y-1">
                          <Link
                            href={`/products/${item.productId}`}
                            className="font-bold text-base-content hover:text-primary"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-base-content/65">
                            Unit: {item.unit} •{" "}
                            <span className="font-semibold text-primary">
                              {formatPrice(item.unitPrice)}
                            </span>
                            {item.hasDiscount && (
                              <span className="ml-1.5 line-through text-base-content/45">
                                {formatPrice(item.regularPrice)}
                              </span>
                            )}
                          </p>
                          {!item.itemAvailable && (
                            <div className="flex flex-wrap items-center gap-2 pt-0.5">
                              <p className="text-xs font-semibold text-error">
                                {item.unavailableReason}
                              </p>
                              {item.stockQuantity > 0 &&
                                item.quantity > item.stockQuantity && (
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() =>
                                      void handleQuantityChange(
                                        item.productId,
                                        item.stockQuantity
                                      )
                                    }
                                    className="btn btn-warning btn-xs"
                                  >
                                    Adjust to {item.stockQuantity}
                                  </button>
                                )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end">
                        <div className="join border border-base-300">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${item.name}`}
                            disabled={busy || item.quantity <= 1}
                            onClick={() =>
                              void handleQuantityChange(
                                item.productId,
                                item.quantity - 1
                              )
                            }
                            className="btn join-item btn-ghost btn-xs"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="join-item flex min-w-10 items-center justify-center px-2 text-sm font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${item.name}`}
                            disabled={
                              busy || item.quantity >= item.stockQuantity
                            }
                            onClick={() =>
                              void handleQuantityChange(
                                item.productId,
                                item.quantity + 1
                              )
                            }
                            className="btn join-item btn-ghost btn-xs"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="min-w-20 text-right font-extrabold text-base-content">
                          {formatPrice(item.lineTotal)}
                        </div>

                        <button
                          type="button"
                          aria-label={`Remove ${item.name}`}
                          disabled={busy}
                          onClick={() =>
                            void handleRemoveItem(item.productId, item.name)
                          }
                          className="btn btn-ghost btn-xs text-error"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 card border border-base-300 bg-base-100 p-6 shadow-xs">
            <h2 className="border-b border-base-300 pb-3 text-lg font-bold">
              Cart Summary
            </h2>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-base-content/70">Total Quantity</dt>
                <dd className="font-semibold">{summary.totalItemsCount} items</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-base-content/70">Subtotal</dt>
                <dd className="font-semibold">{formatPrice(summary.subtotal)}</dd>
              </div>
              <div className="flex justify-between text-success">
                <dt>Product Discounts</dt>
                <dd className="font-semibold">
                  -{formatPrice(summary.discountAmount)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-base-content/70">
                  Delivery ({summary.storeCount}{" "}
                  {summary.storeCount === 1 ? "store" : "stores"})
                </dt>
                <dd className="font-semibold">
                  {formatPrice(summary.deliveryCharge)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-base-300 pt-3 text-base font-extrabold">
                <dt>Total Payable</dt>
                <dd className="text-primary">
                  {formatPrice(summary.totalPayable)}
                </dd>
              </div>
            </dl>

            <p className="mt-3 text-xs text-base-content/60">
              Free delivery applies per store on net orders of{" "}
              {formatPrice(summary.deliveryRule.freeDeliveryThreshold)} or more;
              otherwise {formatPrice(summary.deliveryRule.perStoreCharge)} per
              store.
            </p>

            <div className="mt-5">
              {summary.hasUnavailableItems ? (
                <button
                  type="button"
                  disabled
                  className="btn btn-primary w-full"
                >
                  Resolve Unavailable Items First
                </button>
              ) : (
                <Link
                  href="/dashboard/customer/checkout"
                  className="btn btn-primary w-full gap-2"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Clear Shopping Cart?"
        description="This will remove all items from your persistent cart."
        confirmLabel="Clear Cart"
        confirmVariant="error"
        loading={clearing}
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => void handleClearCart()}
      />
    </div>
  );
}
