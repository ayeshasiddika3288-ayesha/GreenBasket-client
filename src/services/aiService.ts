import { apiRequest } from "@/services/apiClient";
import type { AiAssistantPayload, AiAssistantResponse } from "@/types/ai";
import type { ApiResponse } from "@/types/common";

export function askGroceryAssistantRequest(
  payload: AiAssistantPayload
): Promise<ApiResponse<AiAssistantResponse>> {
  return apiRequest("/ai/grocery-assistant", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
