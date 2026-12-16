import { apiRequest } from "@/services/apiClient";
import type { ApiResponse, HealthData } from "@/types/common";

export function fetchApiHealth(): Promise<ApiResponse<HealthData>> {
  return apiRequest<ApiResponse<HealthData>>("/health", {
    cache: "no-store",
  });
}
