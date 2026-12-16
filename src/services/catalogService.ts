import { apiRequest } from "@/services/apiClient";
import type {
  Category,
  Product,
  ProductListResponse,
  ProductQueryParams,
  Store,
} from "@/types/catalog";
import type { ApiResponse } from "@/types/common";

export function fetchProducts(
  params: ProductQueryParams = {}
): Promise<ApiResponse<ProductListResponse>> {
  const searchParams = new URLSearchParams();

  if (params.search?.trim()) searchParams.set("search", params.search.trim());
  if (params.category) searchParams.set("category", params.category);
  if (params.store) searchParams.set("store", params.store);
  if (params.minPrice) searchParams.set("minPrice", params.minPrice);
  if (params.maxPrice) searchParams.set("maxPrice", params.maxPrice);
  if (params.availability && params.availability !== "all") {
    searchParams.set("availability", params.availability);
  }
  if (params.onOffer) searchParams.set("onOffer", "true");
  if (params.sort) searchParams.set("sort", params.sort);
  if (params.page && params.page > 1) {
    searchParams.set("page", String(params.page));
  }
  if (params.limit) searchParams.set("limit", String(params.limit));

  const qs = searchParams.toString();
  const endpoint = qs ? `/products?${qs}` : "/products";

  return apiRequest<ApiResponse<ProductListResponse>>(endpoint, {
    cache: "no-store",
  });
}

export function fetchFeaturedProducts(
  limit = 8
): Promise<ApiResponse<{ products: Product[] }>> {
  return apiRequest<ApiResponse<{ products: Product[] }>>(
    `/products/featured?limit=${limit}`,
    { cache: "no-store" }
  );
}

export function fetchOfferProducts(
  limit = 6
): Promise<ApiResponse<{ products: Product[] }>> {
  return apiRequest<ApiResponse<{ products: Product[] }>>(
    `/products/offers?limit=${limit}`,
    { cache: "no-store" }
  );
}

export function fetchProductById(
  id: string
): Promise<ApiResponse<{ product: Product }>> {
  return apiRequest<ApiResponse<{ product: Product }>>(
    `/products/${encodeURIComponent(id)}`,
    { cache: "no-store" }
  );
}

export function fetchCategories(): Promise<
  ApiResponse<{ categories: Category[] }>
> {
  return apiRequest<ApiResponse<{ categories: Category[] }>>("/categories", {
    cache: "no-store",
  });
}

export function fetchStores(): Promise<ApiResponse<{ stores: Store[] }>> {
  return apiRequest<ApiResponse<{ stores: Store[] }>>("/stores", {
    cache: "no-store",
  });
}
