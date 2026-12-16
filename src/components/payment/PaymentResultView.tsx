"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  RefreshCw,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ErrorState } from "@/components/ui/StateFeedback";
import { useToast } from "@/providers/ToastProvider";
import { ApiClientError } from "@/services/apiClient";
import {
  fetchPaymentStatusByGroup,
  initiateSslcommerzRequest,
  selectCodRequest,
} from "@/services/paymentService";
import type { PaymentGroupStatusResponse } from "@/types/payment";
import { formatPrice } from "@/utilities/format";

type ExpectedOutcome = "success" | "fail" | "cancel";

function PaymentResultInner({
  expectedOutcome,
}: {
  expectedOutcome: ExpectedOutcome;
}) {
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const checkoutGroupId = searchParams.get("group") || "";

  const [data, setData] = useState<PaymentGroupStatusResponse | null>(null);
  const [loading, setLoading] = useState(Boolean(checkoutGroupId));
  const [error, setError] = useState<string | null>(
    checkoutGroupId ? null : "Missing checkout group reference."
  );
  const [retrying, setRetrying] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const retryLoad = useCallback(() => {
    if (!checkoutGroupId) return;
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  }, [checkoutGroupId]);

  useEffect(() => {
    if (!checkoutGroupId) return;

    let active = true;
    const load = async () => {
      try {
        const res = await fetchPaymentStatusByGroup(checkoutGroupId);
        if (active) {
          setData(res.data ?? null);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Could not verify payment status with the server."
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
  }, [checkoutGroupId, reloadTick]);

  const handleRetrySslcommerz = async () => {
    if (!checkoutGroupId) return;
    setRetrying(true);
    try {
      const res = await initiateSslcommerzRequest(checkoutGroupId);
      const url = res.data?.gatewayPageURL;
      if (url) {
        window.location.assign(url);
      }
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Could not initiate SSLCommerz payment.",
        "error"
      );
      setRetrying(false);
    }
  };

  const handleSwitchToCod = async () => {
    if (!checkoutGroupId) return;
    setRetrying(true);
    try {
      await selectCodRequest(checkoutGroupId);
      showToast("Switched payment method to Cash on Delivery (COD).", "success");
      retryLoad();
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : "Could not switch to COD.",
        "error"
      );
    } finally {
      setRetrying(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-16">
        <div className="card w-full border border-base-300 bg-base-100 p-8 text-center shadow-sm">
          <span className="loading loading-spinner loading-lg mx-auto text-primary" />
          <h1 className="mt-4 text-xl font-bold">
            Verifying Payment Status...
          </h1>
          <p className="mt-1 text-sm text-base-content/70">
            Confirming authoritative transaction status directly with GreenBasket
            backend.
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto w-full max-w-xl flex-1 px-4 py-16">
        <ErrorState
          title="Payment Verification Unavailable"
          message={error || "No payment details found."}
          onRetry={checkoutGroupId ? retryLoad : undefined}
        />
      </div>
    );
  }

  const verifiedStatus = data.payment?.paymentStatus || "unpaid";
  const isPaid = verifiedStatus === "paid";
  const isPending =
    verifiedStatus === "initiated" || verifiedStatus === "pending";
  const isCancelled = verifiedStatus === "cancelled";

  const headline = isPaid
    ? "Payment Verified & Confirmed"
    : isPending
      ? "Payment Pending Verification"
      : isCancelled || expectedOutcome === "cancel"
        ? "Payment Cancelled"
        : "Payment Failed or Unverified";

  const Icon = isPaid
    ? CheckCircle2
    : isPending
      ? Clock
      : isCancelled
        ? AlertTriangle
        : XCircle;

  const iconBg = isPaid
    ? "bg-success/15 text-success"
    : isPending
      ? "bg-warning/15 text-warning"
      : "bg-error/15 text-error";

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-4 py-12 sm:px-6">
      <div className="card border border-base-300 bg-base-100 p-7 shadow-sm sm:p-9">
        <div className="flex items-start gap-4">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconBg}`}
          >
            <Icon className="h-7 w-7" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              {headline}
            </h1>
            <p className="mt-1 text-sm text-base-content/70">
              Checkout Group:{" "}
              <span className="font-mono font-bold text-base-content">
                {checkoutGroupId}
              </span>
            </p>
          </div>
        </div>

        {data.payment && (
          <dl className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-base-300 bg-base-200/60 p-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-base-content/60">Transaction ID</dt>
              <dd className="font-mono font-bold">
                {data.payment.transactionId}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-base-content/60">Verified Status</dt>
              <dd className="font-bold uppercase text-primary">
                {data.payment.paymentStatus}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-base-content/60">Amount</dt>
              <dd className="font-bold">
                {formatPrice(data.payment.amount)} ({data.payment.currency})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-base-content/60">Method</dt>
              <dd className="font-semibold uppercase">
                {data.payment.paymentMethod}
              </dd>
            </div>
          </dl>
        )}

        <div className="mt-6 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-base-content/60">
            Associated Store Orders
          </p>
          {data.orders.map((ord) => (
            <div
              key={ord.id}
              className="flex items-center justify-between rounded-xl border border-base-300 px-4 py-2.5 text-sm"
            >
              <span className="font-mono font-semibold">{ord.orderNumber}</span>
              <span className="text-xs text-base-content/75">
                {formatPrice(ord.totalAmount)} • Order: {ord.orderStatus} •
                Payment: <strong>{ord.paymentStatus}</strong>
              </span>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap gap-3">
          {!isPaid && (
            <>
              <button
                type="button"
                disabled={retrying}
                onClick={handleRetrySslcommerz}
                className="btn btn-primary btn-sm gap-2"
              >
                <CreditCard className="h-4 w-4" />
                {retrying ? "Redirecting..." : "Retry SSLCommerz Payment"}
              </button>
              <button
                type="button"
                disabled={retrying}
                onClick={handleSwitchToCod}
                className="btn btn-outline btn-sm border-base-300"
              >
                Switch to Cash on Delivery
              </button>
            </>
          )}
          <button
            type="button"
            onClick={retryLoad}
            className="btn btn-ghost btn-sm gap-1.5"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Status
          </button>
          <Link
            href="/dashboard/customer/orders"
            className="btn btn-outline btn-sm border-base-300"
          >
            Go to My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PaymentResultView({
  expectedOutcome,
}: {
  expectedOutcome: ExpectedOutcome;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-base-200 text-base-content">
      <Navbar />
      <ProtectedRoute allowedRoles={["customer"]}>
        <PaymentResultInner expectedOutcome={expectedOutcome} />
      </ProtectedRoute>
      <Footer />
    </div>
  );
}
