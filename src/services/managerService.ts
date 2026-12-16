import { apiRequest } from "@/services/apiClient";
import type { ApiResponse } from "@/types/common";
import type {
  ManagerOrder,
  ManagerOrderStatus,
  ManagerOverviewData,
  ManagerProduct,
  ManagerProductListResponse,
  ManagerProfile,
  ManagerStore,
  UpdateManagerStorePayload,
} from "@/types/manager";

export function fetchManagerOverview(): Promise<
  ApiResponse<ManagerOverviewData>
> {
  return apiRequest("/manager/overview", { cache: "no-store" });
}

export function fetchManagerStore(): Promise<
  ApiResponse<{ store: ManagerStore }>
> {
  return apiRequest("/manager/store", { cache: "no-store" });
}

export function updateManagerStoreRequest(
  payload: UpdateManagerStorePayload
): Promise<ApiResponse<{ store: ManagerStore }>> {
  return apiRequest("/manager/store", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function fetchManagerProducts(params: {
  search?: string;
  category?: string;
  availability?: string;
  page?: number;
  limit?: number;
} = {}): Promise<ApiResponse<ManagerProductListResponse>> {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.category) qs.set("category", params.category);
  if (params.availability && params.availability !== "all") {
    qs.set("availability", params.availability);
  }
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();

  return apiRequest(`/manager/products${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
}

export function createManagerProductRequest(
  formData: FormData
): Promise<ApiResponse<{ product: ManagerProduct }>> {
  return apiRequest("/manager/products", {
    method: "POST",
    body: formData,
  });
}

export function updateManagerProductRequest(
  productId: string,
  formData: FormData
): Promise<ApiResponse<{ product: ManagerProduct }>> {
  return apiRequest(`/manager/products/${productId}`, {
    method: "PATCH",
    body: formData,
  });
}

export function updateManagerProductStockRequest(
  productId: string,
  payload: { stockQuantity: number; isAvailable?: boolean }
): Promise<ApiResponse<{ product: ManagerProduct }>> {
  return apiRequest(`/manager/products/${productId}/stock`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function deleteManagerProductRequest(
  productId: string
): Promise<ApiResponse<{ id: string }>> {
  return apiRequest(`/manager/products/${productId}`, {
    method: "DELETE",
  });
}

export function fetchManagerOrders(params: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
} = {}): Promise<
  ApiResponse<{
    orders: ManagerOrder[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalOrders: number;
      limit: number;
    };
    moduleReady: boolean;
  }>
> {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.status && params.status !== "all") qs.set("status", params.status);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();

  return apiRequest(`/manager/orders${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
}

export function updateManagerOrderStatusRequest(
  orderId: string,
  orderStatus: ManagerOrderStatus
): Promise<ApiResponse<{ order: ManagerOrder }>> {
  return apiRequest(`/manager/orders/${orderId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ orderStatus }),
  });
}

export function confirmManagerCodCollectedRequest(
  orderId: string
): Promise<ApiResponse<{ order: ManagerOrder }>> {
  return apiRequest(`/manager/orders/${orderId}/cod-collected`, {
    method: "PATCH",
  });
}

export function fetchManagerProfile(): Promise<
  ApiResponse<{ profile: ManagerProfile }>
> {
  return apiRequest("/manager/profile", { cache: "no-store" });
}

export function updateManagerProfileRequest(payload: {
  name?: string;
  photoURL?: string;
}): Promise<ApiResponse<{ profile: ManagerProfile }>> {
  return apiRequest("/manager/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
