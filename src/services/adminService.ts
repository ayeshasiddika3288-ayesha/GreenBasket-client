import { apiRequest } from "@/services/apiClient";
import type {
  AdminOverviewData,
  AdminPagination,
  AdminProfileResponse,
  AdminStore,
  AdminStoreManager,
  AdminTransaction,
  CreateStorePayload,
  UpdateAdminProfilePayload,
  UpdateStorePayload,
} from "@/types/admin";
import type { UserStatus } from "@/types/auth";
import type { ApiResponse } from "@/types/common";

export function fetchAdminOverview(): Promise<ApiResponse<AdminOverviewData>> {
  return apiRequest<ApiResponse<AdminOverviewData>>("/admin/overview", {
    cache: "no-store",
  });
}

export function fetchAdminStoreManagers(params: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
} = {}): Promise<
  ApiResponse<{ managers: AdminStoreManager[]; pagination: AdminPagination }>
> {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.status && params.status !== "all") qs.set("status", params.status);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();

  return apiRequest(`/admin/store-managers${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
}

export function updateAdminManagerStatus(
  managerId: string,
  status: UserStatus
): Promise<ApiResponse<{ manager: AdminStoreManager }>> {
  return apiRequest(`/admin/store-managers/${managerId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function assignAdminManagerStore(
  managerId: string,
  payload: { storeId: string | null; activate?: boolean }
): Promise<ApiResponse<{ manager: AdminStoreManager }>> {
  return apiRequest(`/admin/store-managers/${managerId}/assign-store`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function fetchAdminStores(params: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
} = {}): Promise<
  ApiResponse<{ stores: AdminStore[]; pagination: AdminPagination }>
> {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.status && params.status !== "all") qs.set("status", params.status);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();

  return apiRequest(`/admin/stores${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
}

export function createAdminStoreRequest(
  payload: CreateStorePayload
): Promise<ApiResponse<{ store: AdminStore }>> {
  return apiRequest("/admin/stores", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateAdminStoreRequest(
  storeId: string,
  payload: UpdateStorePayload
): Promise<ApiResponse<{ store: AdminStore }>> {
  return apiRequest(`/admin/stores/${storeId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function updateAdminStoreStatusRequest(
  storeId: string,
  isActive: boolean
): Promise<ApiResponse<{ store: AdminStore }>> {
  return apiRequest(`/admin/stores/${storeId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

export function fetchAdminTransactions(params: {
  search?: string;
  status?: string;
  method?: string;
  page?: number;
  limit?: number;
} = {}): Promise<
  ApiResponse<{
    transactions: AdminTransaction[];
    pagination: AdminPagination;
    moduleReady: boolean;
    refundSupported?: boolean;
  }>
> {
  const qs = new URLSearchParams();
  if (params.search?.trim()) qs.set("search", params.search.trim());
  if (params.status && params.status !== "all") qs.set("status", params.status);
  if (params.method && params.method !== "all") qs.set("method", params.method);
  if (params.page) qs.set("page", String(params.page));
  if (params.limit) qs.set("limit", String(params.limit));
  const query = qs.toString();

  return apiRequest(`/admin/transactions${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
}

export function fetchAdminProfile(): Promise<ApiResponse<AdminProfileResponse>> {
  return apiRequest("/admin/profile", {
    cache: "no-store",
  });
}

export function updateAdminProfileRequest(
  payload: UpdateAdminProfilePayload
): Promise<ApiResponse<AdminProfileResponse>> {
  return apiRequest("/admin/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
