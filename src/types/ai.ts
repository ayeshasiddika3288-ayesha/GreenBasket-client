import type { Product } from "@/types/catalog";

export type AiChatRole = "user" | "assistant";

export interface AiHistoryItem {
  role: AiChatRole;
  content: string;
}

export interface AiPreferences {
  budget?: number;
  dietary?: string;
  householdSize?: number;
  durationDays?: number;
}

export interface AiChatMessage {
  id: string;
  role: AiChatRole;
  content: string;
  recommendations?: Product[];
}

export interface AiAssistantPayload {
  message: string;
  history?: AiHistoryItem[];
  preferences?: AiPreferences;
}

export interface AiAssistantResponse {
  reply: string;
  recommendations: Product[];
  catalogMatchedCount: number;
}
