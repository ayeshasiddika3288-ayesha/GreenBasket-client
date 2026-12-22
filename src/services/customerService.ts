import { apiRequest } from "@/services/apiClient";
import type { AuthUser } from "@/types/auth";
import type { ApiResponse } from "@/types/common";
import type {
  CartDTO,
  CheckoutPayload,
  CheckoutResult,
  CustomerOverviewData,
  OrderDTO,
  SiblingOrderSummary,
} from "@/types/customer";

export function fetchCartRequest(): Promise<ApiResponse<{ cart: CartDTO }>> {
  return apiRequest("/cart", { cache: "no-store" });
}

export function addCartItemRequest(payload: {
  productId: string;
  quantity?: number;
}): Promise<ApiResponse<{ cart: CartDTO }>> {
  return apiRequest("/cart/items", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateCartItemRequest(
  productId: string,
  quantity: number
): Promise<ApiResponse<{ cart: CartDTO }>> {
  return apiRequest(`/cart/items/${productId}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItemRequest(
  productId: string
): Promise<ApiResponse<{ cart: CartDTO }>> {
  return apiRequest(`/cart/items/${productId}`, {
    method: "DELETE",
  });
}

export function clearCartRequest(): Promise<ApiResponse<{ cart: CartDTO }>> {
  return apiRequest("/cart", {
    method: "DELETE",
  });
}

export function fetchCustomerOverview(): Promise<
  ApiResponse<CustomerOverviewData>
> {
  return apiRequest("/customer/overview", { cache: "no-store" });
}

export function checkoutCartRequest(
  payload: CheckoutPayload
): Promise<ApiResponse<CheckoutResult>> {
  return apiRequest("/customer/checkout", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchCustomerOrders(params: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
} = {}): Promise<
  ApiResponse<{
    orders: OrderDTO[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalOrders: number;
      limit: number;
    };
  }>
> {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.status && params.status !== "all") qs.set("status", params.status);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();

  return apiRequest(`/customer/orders${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
}

export function fetchCustomerOrderById(orderId: string): Promise<
  ApiResponse<{
    order: OrderDTO;
    siblingOrders: SiblingOrderSummary[];
  }>
> {
  return apiRequest(`/customer/orders/${orderId}`, { cache: "no-store" });
}

export function cancelCustomerOrderRequest(
  orderId: string
): Promise<ApiResponse<{ order: OrderDTO }>> {
  return apiRequest(`/customer/orders/${orderId}/cancel`, {
    method: "PATCH",
  });
}

export function fetchCustomerProfile(): Promise<
  ApiResponse<{ profile: AuthUser }>
> {
  return apiRequest("/customer/profile", { cache: "no-store" });
}

export function updateCustomerProfileRequest(payload: {
  name?: string;
  photoURL?: string;
  photoFile?: File | null;
}): Promise<ApiResponse<{ profile: AuthUser }>> {
  if (payload.photoFile) {
    const formData = new FormData();
    if (payload.name !== undefined) {
      formData.append("name", payload.name);
    }
    formData.append("photo", payload.photoFile);

    return apiRequest("/customer/profile", {
      method: "PATCH",
      body: formData,
    });
  }

  return apiRequest("/customer/profile", {
    method: "PATCH",
    body: JSON.stringify({
      name: payload.name,
      photoURL: payload.photoURL,
    }),
  });
}
