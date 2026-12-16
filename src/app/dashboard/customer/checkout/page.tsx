"use client";

import {
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Phone,
  ShoppingBag,
  Store as StoreIcon,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { EmptyState, ErrorState } from "@/components/ui/StateFeedback";
import { useAuth } from "@/providers/AuthProvider";
import { useCart } from "@/providers/CartProvider";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import { checkoutCartRequest } from "@/services/customerService";
import type { CheckoutResult } from "@/types/customer";
import { formatPrice } from "@/utilities/format";

const createIdempotencyKey = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? `chk-${crypto.randomUUID()}`
    : `chk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export default function CustomerCheckoutPage() {
  const { user } = useAuth();
  const { cart, isLoading, error, refreshCart } = useCart();
  const { showToast } = useToast();

  const [recipientName, setRecipientName] = useState(user?.name || "");
  const [contactNumber, setContactNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [idempotencyKey] = useState(createIdempotencyKey);

  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [completedCheckout, setCompletedCheckout] =
    useState<CheckoutResult | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCheckoutError(null);
    setSubmitting(true);

    try {
      const res = await checkoutCartRequest({
        recipientName: recipientName.trim(),
        contactNumber: contactNumber.trim(),
        deliveryAddress: deliveryAddress.trim(),
        deliveryNotes: deliveryNotes.trim(),
        idempotencyKey,
      });

      const result = res.data ?? null;
      setCompletedCheckout(result);
      await refreshCart();
      showToast(
        `Placed ${result?.orders.length || 1} store order(s) successfully.`,
        "success"
      );
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : "Checkout failed. Please verify your cart and try again.";
      setCheckoutError(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (completedCheckout) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="card border border-success/30 bg-base-100 p-8 shadow-sm">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-success/15 text-success">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                Order(s) Placed Successfully
              </h1>
              <p className="mt-1 text-sm text-base-content/75">
                Checkout Group ID:{" "}
                <span className="font-mono font-bold text-base-content">
                  {completedCheckout.checkoutGroupId}
                </span>
              </p>
              <p className="mt-1 text-xs text-base-content/65">
                Created {completedCheckout.orders.length} store-specific{" "}
                {completedCheckout.orders.length === 1 ? "order" : "orders"}{" "}
                with status <strong>Pending</strong> and payment{" "}
                <strong>Unpaid</strong> (online payment gateway &amp; COD
                confirmation will be completed in Step 7).
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {completedCheckout.orders.map((order) => {
              const storeName =
                typeof order.store === "object" && order.store
                  ? order.store.name
                  : "Partner Store";
              return (
                <div
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-base-300 bg-base-200/60 p-4 text-sm"
                >
                  <div>
                    <p className="font-mono font-bold text-base-content">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-base-content/70">
                      Store: {storeName} • {order.items.length} item(s)
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-primary">
                      {formatPrice(order.totalAmount)}
                    </p>
                    <span className="badge badge-warning badge-xs font-semibold">
                      {order.orderStatus} • {order.paymentStatus}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/dashboard/customer/orders"
              className="btn btn-primary btn-sm"
            >
              View My Orders
            </Link>
            <Link
              href="/shop"
              className="btn btn-outline btn-sm border-base-300"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading && cart.items.length === 0) {
    return <div className="skeleton h-96 w-full rounded-3xl" />;
  }

  if (error) {
    return (
      <ErrorState
        title="Checkout unavailable"
        message={error}
        onRetry={() => void refreshCart()}
      />
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-extrabold tracking-tight">Checkout</h1>
        <EmptyState
          title="Your cart is empty"
          description="Add grocery products to your cart before proceeding to checkout."
          action={
            <Link href="/shop" className="btn btn-primary btn-sm gap-2">
              <ShoppingBag className="h-4 w-4" />
              Browse Shop
            </Link>
          }
        />
      </div>
    );
  }

  const { summary, storeGroups } = cart;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Multi-Store Checkout
        </h1>
        <p className="text-sm text-base-content/70">
          Enter your delivery details. Items from {summary.storeCount}{" "}
          {summary.storeCount === 1 ? "store" : "stores"} will create{" "}
          {summary.storeCount}{" "}
          {summary.storeCount === 1 ? "store order" : "separate store orders"}{" "}
          linked under one checkout group.
        </p>
      </div>

      {summary.hasUnavailableItems && (
        <div role="alert" className="alert alert-warning text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            Some items in your cart are unavailable or exceed stock. Please{" "}
            <Link href="/dashboard/customer/cart" className="link font-bold">
              review your cart
            </Link>{" "}
            before placing your order.
          </span>
        </div>
      )}

      {checkoutError && (
        <div role="alert" className="alert alert-error text-sm">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{checkoutError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Delivery Form */}
        <form
          onSubmit={handleSubmit}
          className="card border border-base-300 bg-base-100 p-6 shadow-xs sm:p-8 lg:col-span-7"
        >
          <h2 className="mb-5 text-lg font-bold">Delivery Address Form</h2>

          <div className="space-y-4">
            <label className="form-control w-full">
              <span className="label pb-1">
                <span className="label-text font-medium">
                  Recipient Name *
                </span>
              </span>
              <div className="input input-bordered flex w-full items-center gap-2">
                <UserIcon className="h-4 w-4 text-base-content/50" />
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="grow"
                />
              </div>
            </label>

            <label className="form-control w-full">
              <span className="label pb-1">
                <span className="label-text font-medium">
                  Contact Number *
                </span>
              </span>
              <div className="input input-bordered flex w-full items-center gap-2">
                <Phone className="h-4 w-4 text-base-content/50" />
                <input
                  type="tel"
                  required
                  minLength={6}
                  maxLength={25}
                  placeholder="+880 1700-000000"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  className="grow"
                />
              </div>
            </label>

            <label className="form-control w-full">
              <span className="label pb-1">
                <span className="label-text font-medium">
                  Complete Delivery Address *
                </span>
              </span>
              <div className="relative">
                <MapPin className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-base-content/50" />
                <textarea
                  rows={3}
                  required
                  minLength={8}
                  maxLength={400}
                  placeholder="House, Road, Block/Area, City..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="textarea textarea-bordered w-full pl-10"
                />
              </div>
            </label>

            <label className="form-control w-full">
              <span className="label pb-1">
                <span className="label-text font-medium">
                  Delivery Instructions (Optional)
                </span>
              </span>
              <input
                type="text"
                maxLength={300}
                placeholder="Call upon arrival, leave at reception, etc."
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                className="input input-bordered w-full"
              />
            </label>

            <div className="rounded-xl border border-base-300 bg-base-200/60 p-3.5 text-xs text-base-content/75">
              Orders are created with status <strong>Pending</strong> and
              payment <strong>Unpaid</strong>. Cash on Delivery / SSLCommerz /
              Stripe payment confirmation will be wired in Step 7.
            </div>

            <button
              type="submit"
              disabled={submitting || summary.hasUnavailableItems}
              className="btn btn-primary w-full"
            >
              {submitting ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  Placing Store Order(s)...
                </>
              ) : (
                `Place Order (${formatPrice(summary.totalPayable)})`
              )}
            </button>
          </div>
        </form>

        {/* Store-Grouped Breakdown */}
        <aside className="space-y-4 lg:col-span-5">
          {storeGroups.map((group, idx) => (
            <div
              key={group.storeId}
              className="card border border-base-300 bg-base-100 p-5 shadow-xs"
            >
              <div className="mb-3 flex items-center justify-between border-b border-base-300 pb-2.5">
                <span className="inline-flex items-center gap-2 text-sm font-bold">
                  <StoreIcon className="h-4 w-4 text-primary" />
                  Order #{idx + 1}: {group.storeName}
                </span>
                <span className="text-xs font-semibold text-base-content/60">
                  {group.items.length} item(s)
                </span>
              </div>

              <ul className="space-y-2 text-xs">
                {group.items.map((item) => (
                  <li
                    key={item.productId}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="truncate text-base-content/80">
                      {item.quantity} × {item.name} ({item.unit})
                    </span>
                    <span className="font-semibold">
                      {formatPrice(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-3 space-y-1 border-t border-base-300 pt-2.5 text-xs">
                <div className="flex justify-between text-base-content/70">
                  <dt>Subtotal</dt>
                  <dd>{formatPrice(group.subtotal)}</dd>
                </div>
                <div className="flex justify-between text-success">
                  <dt>Discount</dt>
                  <dd>-{formatPrice(group.discountAmount)}</dd>
                </div>
                <div className="flex justify-between text-base-content/70">
                  <dt>Delivery Charge</dt>
                  <dd>
                    {group.deliveryCharge === 0
                      ? "Free"
                      : formatPrice(group.deliveryCharge)}
                  </dd>
                </div>
                <div className="flex justify-between pt-1 text-sm font-bold text-base-content">
                  <dt>Store Order Total</dt>
                  <dd className="text-primary">
                    {formatPrice(group.totalAmount)}
                  </dd>
                </div>
              </dl>
            </div>
          ))}

          <div className="card border border-primary/30 bg-base-100 p-5 shadow-xs">
            <div className="flex items-center justify-between text-base font-extrabold">
              <span>Combined Checkout Total</span>
              <span className="text-primary">
                {formatPrice(summary.totalPayable)}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
