import { apiRequest } from "@/services/apiClient";
import type { AuthUser, LoginPayload, RegisterPayload } from "@/types/auth";
import type { ApiResponse } from "@/types/common";

export function registerRequest(
  payload: RegisterPayload
): Promise<ApiResponse<{ user: AuthUser }>> {
  if (payload.photoFile) {
    const formData = new FormData();
    formData.append("name", payload.name);
    formData.append("email", payload.email);
    formData.append("password", payload.password);
    formData.append("role", payload.role);
    formData.append("photoURL", "");
    formData.append("photo", payload.photoFile);

    return apiRequest<ApiResponse<{ user: AuthUser }>>("/auth/register", {
      method: "POST",
      body: formData,
    });
  }

  return apiRequest<ApiResponse<{ user: AuthUser }>>("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      photoURL: payload.photoURL,
      password: payload.password,
      role: payload.role,
    }),
  });
}

export function loginRequest(
  payload: LoginPayload
): Promise<ApiResponse<{ user: AuthUser }>> {
  return apiRequest<ApiResponse<{ user: AuthUser }>>("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function googleLoginRequest(
  idToken: string
): Promise<ApiResponse<{ user: AuthUser }>> {
  return apiRequest<ApiResponse<{ user: AuthUser }>>("/auth/google", {
    method: "POST",
    body: JSON.stringify({ idToken }),
  });
}

export function logoutRequest(): Promise<ApiResponse<null>> {
  return apiRequest<ApiResponse<null>>("/auth/logout", {
    method: "POST",
  });
}

export function fetchCurrentUserRequest(): Promise<
  ApiResponse<{ user: AuthUser }>
> {
  return apiRequest<ApiResponse<{ user: AuthUser }>>("/auth/me", {
    method: "GET",
    cache: "no-store",
  });
}
