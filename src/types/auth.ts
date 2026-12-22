export type UserRole = "customer" | "store_manager" | "admin";
export type UserStatus = "active" | "inactive" | "pending";
export type PublicRegisterRole = "customer" | "store_manager";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  photoURL: string;
  role: UserRole;
  status: UserStatus;
  assignedStore: string | null;
  authProviders: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  photoURL?: string;
  photoFile?: File | null;
  password: string;
  role: PublicRegisterRole;
}

export interface LoginPayload {
  email: string;
  password: string;
}
