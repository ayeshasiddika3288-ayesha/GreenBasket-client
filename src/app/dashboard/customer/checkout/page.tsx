"use client";

import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  CreditCard,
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
import {
  initiateSslcommerzRequest,
  selectCodRequest,
} from "@/services/paymentService";
import type { CheckoutResult } from "@/types/customer";
import type { GatewayMethod } from "@/types/payment";
import { formatPrice } from "@/utilities/format";

const createIdempotencyKey = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? `chk-${crypto.randomUUID()}`
    : `chk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export default function CustomerCheckoutPage() {
  const { user } = useAuth();
  const { cart, isLoading, error, refreshCart } = useCart();
  const { showToast } = useToast();

  const [recipientNameInput, setRecipientNameInput] = useState<string | null>(
    null
  );
  const recipientName = recipientNameInput ?? user?.name ?? "";
  const [contactNumber, setContactNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [postcode, setPostcode] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<GatewayMethod>("sslcommerz");
  const [idempotencyKey] = useState(createIdempotencyKey);

  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [completedCodCheckout, setCompletedCodCheckout] = useState<{
    checkout: CheckoutResult;
    transactionId: string;
  } | null>(null);
  const [pendingPaymentOrderGroup, setPendingPaymentOrderGroup] = useState<
    string | null
  >(null);
  const [pendingCheckoutResult, setPendingCheckoutResult] =
    useState<CheckoutResult | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setCheckoutError(null);

    if (!pendingPaymentOrderGroup) {
      if (recipientName.trim().length < 2) {
        const msg = "Recipient name must be at least 2 characters.";
        setCheckoutError(msg);
        showToast(msg, "error");
        return;
      }
      if (contactNumber.trim().length < 6) {
        const msg = "Please enter a valid contact phone number (at least 6 characters).";
        setCheckoutError(msg);
        showToast(msg, "error");
        return;
      }
      if (deliveryAddress.trim().length < 8) {
        const msg = "Please provide a complete delivery address (at least 8 characters).";
        setCheckoutError(msg);
        showToast(msg, "error");
        return;
      }
      if (!/^[A-Za-z0-9\s-]{3,12}$/.test(postcode.trim())) {
        const msg = "Please provide a valid postcode (e.g. 1205).";
        setCheckoutError(msg);
        showToast(msg, "error");
        return;
      }
    }

    setSubmitting(true);

    try {
      let groupId = pendingPaymentOrderGroup;
      let checkoutResult: CheckoutResult | null = pendingCheckoutResult;

      if (!groupId) {
        const checkoutRes = await checkoutCartRequest({
          recipientName: recipientName.trim(),
          contactNumber: contactNumber.trim(),
          deliveryAddress: deliveryAddress.trim(),
          postcode: postcode.trim(),
          deliveryNotes: deliveryNotes.trim(),
          idempotencyKey,
        });
        checkoutResult = checkoutRes.data ?? null;
        groupId = checkoutResult?.checkoutGroupId || null;
        if (groupId) {
          setPendingPaymentOrderGroup(groupId);
          setPendingCheckoutResult(checkoutResult);
        }
        await refreshCart();
      }

      if (!groupId) {
        throw new Error("Could not determine checkout group ID.");
      }

      if (paymentMethod === "cod") {
        const codRes = await selectCodRequest(groupId);
        const codTxId = codRes.data?.payment?.transactionId || "";
        if (checkoutResult) {
          setCompletedCodCheckout({
            checkout: checkoutResult,
            transactionId: codTxId,
          });
        } else {
          setCompletedCodCheckout({
            checkout: {
              checkoutGroupId: groupId,
              orders: [],
              duplicatePrevented: false,
              transactionMode: "cod",
            },
            transactionId: codTxId,
          });
        }
        showToast(
          "Cash on Delivery order(s) placed. Payment remains unpaid until delivery.",
          "success"
        );
        return;
      }

      // SSLCommerz hosted payment initiation
      const sslRes = await initiateSslcommerzRequest(groupId);
      const gatewayUrl = sslRes.data?.gatewayPageURL;
      if (!gatewayUrl) {
        throw new Error("SSLCommerz did not return a hosted payment URL.");
      }
      window.location.assign(gatewayUrl);
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Checkout failed. Please try again.";
      setCheckoutError(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (completedCodCheckout) {
    const { checkout, transactionId } = completedCodCheckout;
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="card border border-success/30 bg-base-100 p-8 shadow-sm">
          <div className="flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-success/15 text-success">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                Cash on Delivery Order Placed
              </h1>
              <p className="mt-1 text-sm text-base-content/75">
                Checkout Group ID:{" "}
                <span className="font-mono font-bold text-base-content">
                  {checkout.checkoutGroupId}
                </span>
                {transactionId && (
                  <>
                    {" "}
                    • Reference:{" "}
                    <span className="font-mono font-semibold">
                      {transactionId}
                    </span>
                  </>
                )}
              </p>
              <p className="mt-1 text-xs text-base-content/65">
                Payment Method: <strong>Cash on Delivery (COD)</strong> •
                Payment Status: <strong>Unpaid</strong> (collected at your
                doorstep upon delivery).
              </p>
            </div>
          </div>

          {checkout.orders.length > 0 && (
            <div className="mt-6 space-y-3">
              {checkout.orders.map((order) => {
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
                        {order.orderStatus} • unpaid (COD)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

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

  if (cart.items.length === 0 && !pendingPaymentOrderGroup) {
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
          Multi-Store Checkout &amp; Payment
        </h1>
        <p className="text-sm text-base-content/70">
          {pendingPaymentOrderGroup
            ? `Your order group (${pendingPaymentOrderGroup}) is created and awaiting payment selection.`
            : `Items from ${summary.storeCount} ${summary.storeCount === 1 ? "store" : "stores"} will create ${summary.storeCount} ${summary.storeCount === 1 ? "order" : "store orders"} under one checkout group.`}
        </p>
      </div>

      {summary.hasUnavailableItems && !pendingPaymentOrderGroup && (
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
          <div className="flex flex-col gap-1">
            <span>{checkoutError}</span>
            {pendingPaymentOrderGroup && (
              <span className="text-xs">
                Your orders ({pendingPaymentOrderGroup}) are saved as unpaid. You
                can retry SSLCommerz, switch to COD below, or manage them in{" "}
                <Link
                  href="/dashboard/customer/orders"
                  className="link font-bold"
                >
                  My Orders
                </Link>
                .
              </span>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="card border border-base-300 bg-base-100 p-6 shadow-xs sm:p-8 lg:col-span-7"
        >
          <h2 className="mb-5 text-lg font-bold">1. Delivery Information</h2>

          <div className="space-y-4">
            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-base-content">
                Recipient Name *
              </span>
              <div className="input input-bordered flex h-11 w-full items-center gap-2">
                <UserIcon className="h-4 w-4 shrink-0 text-base-content/50" />
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  disabled={Boolean(pendingPaymentOrderGroup)}
                  value={recipientName}
                  onChange={(e) => setRecipientNameInput(e.target.value)}
                  className="min-w-0 grow"
                />
              </div>
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex w-full min-w-0 flex-col gap-1.5">
                <span className="text-sm font-medium text-base-content">
                  Contact Number *
                </span>
                <div className="input input-bordered flex h-11 w-full items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-base-content/50" />
                  <input
                    type="tel"
                    required
                    minLength={6}
                    maxLength={25}
                    disabled={Boolean(pendingPaymentOrderGroup)}
                    placeholder="+880 1700-000000"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    className="min-w-0 grow"
                  />
                </div>
              </label>

              <label className="flex w-full min-w-0 flex-col gap-1.5">
                <span className="text-sm font-medium text-base-content">
                  Postcode *
                </span>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={12}
                  disabled={Boolean(pendingPaymentOrderGroup)}
                  placeholder="1205"
                  value={postcode}
                  onChange={(e) => setPostcode(e.target.value)}
                  className="input input-bordered h-11 w-full"
                />
              </label>
            </div>

            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-base-content">
                Complete Delivery Address *
              </span>
              <div className="relative w-full">
                <MapPin className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-base-content/50" />
                <textarea
                  rows={3}
                  required
                  minLength={8}
                  maxLength={400}
                  disabled={Boolean(pendingPaymentOrderGroup)}
                  placeholder="House, Road, Block/Area, City..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="textarea textarea-bordered min-h-24 w-full pl-10"
                />
              </div>
            </label>

            <label className="flex w-full min-w-0 flex-col gap-1.5">
              <span className="text-sm font-medium text-base-content">
                Delivery Instructions (Optional)
              </span>
              <input
                type="text"
                maxLength={300}
                disabled={Boolean(pendingPaymentOrderGroup)}
                placeholder="Call upon arrival, leave at reception, etc."
                value={deliveryNotes}
                onChange={(e) => setDeliveryNotes(e.target.value)}
                className="input input-bordered h-11 w-full"
              />
            </label>

            {/* Payment Method Selection */}
            <div className="pt-4">
              <h2 className="mb-4 text-lg font-bold">2. Payment Method</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label
                  className={`flex h-full w-full min-w-0 cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
                    paymentMethod === "sslcommerz"
                      ? "border-primary bg-primary/5"
                      : "border-base-300 bg-base-100"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="sslcommerz"
                    checked={paymentMethod === "sslcommerz"}
                    onChange={() => setPaymentMethod("sslcommerz")}
                    className="radio radio-primary radio-sm mt-0.5 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-sm leading-5 font-bold">
                      <CreditCard className="h-4 w-4 shrink-0 text-primary" />
                      SSLCommerz Online
                    </span>
                    <p className="mt-1 text-xs leading-relaxed text-base-content/70">
                      Redirects to SSLCommerz hosted checkout (Cards, Mobile
                      Banking, Net Banking).
                    </p>
                  </div>
                </label>

                <label
                  className={`flex h-full w-full min-w-0 cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-colors ${
                    paymentMethod === "cod"
                      ? "border-primary bg-primary/5"
                      : "border-base-300 bg-base-100"
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                    className="radio radio-primary radio-sm mt-0.5 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-sm leading-5 font-bold">
                      <Banknote className="h-4 w-4 shrink-0 text-primary" />
                      Cash on Delivery (COD)
                    </span>
                    <p className="mt-1 text-xs leading-relaxed text-base-content/70">
                      Pay cash at delivery. Orders stay unpaid until cash is
                      collected.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={
                submitting ||
                (!pendingPaymentOrderGroup && summary.hasUnavailableItems)
              }
              className="btn btn-primary mt-2 w-full"
            >
              {submitting ? (
                <>
                  <span className="loading loading-spinner loading-sm" />
                  {paymentMethod === "sslcommerz"
                    ? "Initiating SSLCommerz Payment..."
                    : "Confirming COD Order..."}
                </>
              ) : paymentMethod === "sslcommerz" ? (
                `Pay Now with SSLCommerz${!pendingPaymentOrderGroup ? ` (${formatPrice(summary.totalPayable)})` : ""}`
              ) : (
                `Confirm Cash on Delivery${!pendingPaymentOrderGroup ? ` (${formatPrice(summary.totalPayable)})` : ""}`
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

          {!pendingPaymentOrderGroup && (
            <div className="card border border-primary/30 bg-base-100 p-5 shadow-xs">
              <div className="flex items-center justify-between text-base font-extrabold">
                <span>Combined Checkout Total</span>
                <span className="text-primary">
                  {formatPrice(summary.totalPayable)}
                </span>
              </div>
              <p className="mt-1 text-xs text-base-content/65">
                Selected method:{" "}
                <strong className="uppercase">{paymentMethod}</strong>
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
