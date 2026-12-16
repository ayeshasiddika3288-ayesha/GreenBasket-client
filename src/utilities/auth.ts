import type { UserRole } from "@/types/auth";

export function getDashboardRouteByRole(role?: UserRole | null): string {
  switch (role) {
    case "admin":
      return "/dashboard?view=admin";
    case "store_manager":
      return "/dashboard?view=manager";
    case "customer":
      return "/dashboard?view=customer";
    default:
      return "/login";
  }
}

export function formatRoleLabel(role?: UserRole | null): string {
  switch (role) {
    case "admin":
      return "Admin";
    case "store_manager":
      return "Store Manager";
    case "customer":
      return "Customer";
    default:
      return "Guest";
  }
}

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }
  return null;
}
