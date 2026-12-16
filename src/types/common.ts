export interface DatabaseStatus {
  state: "disconnected" | "connected" | "connecting" | "disconnecting" | "unknown";
  readyState: number;
  configured: boolean;
}

export interface HealthData {
  service: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
  database: DatabaseStatus;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data?: T;
}
