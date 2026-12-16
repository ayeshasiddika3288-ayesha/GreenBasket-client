import type { ManagerOrderStatus } from "@/types/manager";

const ORDER_STATUS_META: Record<
  ManagerOrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: { label: "Pending", badgeClass: "badge-warning" },
  confirmed: { label: "Confirmed", badgeClass: "badge-info" },
  cancelled: { label: "Cancelled", badgeClass: "badge-error" },
  ready_for_delivery: {
    label: "Ready for Delivery",
    badgeClass: "badge-primary",
  },
  out_for_delivery: {
    label: "Out for Delivery",
    badgeClass: "badge-accent",
  },
  delivered: { label: "Delivered", badgeClass: "badge-success" },
};

export function OrderStatusBadge({ status }: { status: ManagerOrderStatus }) {
  const meta = ORDER_STATUS_META[status] || {
    label: status,
    badgeClass: "badge-ghost",
  };
  return (
    <span className={`badge badge-sm font-semibold ${meta.badgeClass}`}>
      {meta.label}
    </span>
  );
}
