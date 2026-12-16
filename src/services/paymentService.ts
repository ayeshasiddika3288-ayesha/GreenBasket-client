import { apiRequest } from "@/services/apiClient";
import type { ApiResponse } from "@/types/common";
import type {
  CustomerPaymentDTO,
  PaymentGroupStatusResponse,
  SslcommerzInitiateResponse,
} from "@/types/payment";

export function initiateSslcommerzRequest(
  checkoutGroupId: string
): Promise<ApiResponse<SslcommerzInitiateResponse>> {
  return apiRequest("/payments/sslcommerz/initiate", {
    method: "POST",
    body: JSON.stringify({ checkoutGroupId }),
  });
}

export function selectCodRequest(
  checkoutGroupId: string
): Promise<ApiResponse<{ payment: CustomerPaymentDTO }>> {
  return apiRequest("/payments/cod/confirm", {
    method: "POST",
    body: JSON.stringify({ checkoutGroupId }),
  });
}

export function fetchPaymentStatusByGroup(
  checkoutGroupId: string
): Promise<ApiResponse<PaymentGroupStatusResponse>> {
  return apiRequest(
    `/payments/status/${encodeURIComponent(checkoutGroupId)}`,
    { cache: "no-store" }
  );
}

export function fetchCustomerPayments(params: {
  status?: string;
  method?: string;
  page?: number;
  limit?: number;
} = {}): Promise<
  ApiResponse<{
    payments: CustomerPaymentDTO[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalPayments: number;
      limit: number;
    };
  }>
> {
  const qs = new URLSearchParams();
  if (params.status && params.status !== "all") qs.set("status", params.status);
  if (params.method && params.method !== "all") qs.set("method", params.method);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();

  return apiRequest(`/payments/my${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
}
