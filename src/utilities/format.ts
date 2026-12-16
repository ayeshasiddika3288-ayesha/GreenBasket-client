import type { StoreAddress } from "@/types/catalog";

export function formatPrice(amount: number): string {
  const numeric = Number(amount ?? 0);
  const formatted = Number.isInteger(numeric)
    ? numeric.toLocaleString("en-US")
    : numeric.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
  return `৳${formatted}`;
}

export function formatStoreAddress(address?: StoreAddress): string {
  if (!address) return "Local Partner Store";
  const parts = [address.area, address.city, address.country].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "Local Partner Store";
}
