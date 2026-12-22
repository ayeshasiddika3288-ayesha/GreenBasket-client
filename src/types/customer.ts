import type { StoreAddress } from "@/types/catalog";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "ready_for_delivery"
  | "out_for_delivery"
  | "delivered";

export type PaymentStatus = "unpaid" | "paid" | "failed" | "cancelled";

export interface CartItemDTO {
  productId: string;
  name: string;
  image: string;
  unit: string;
  quantity: number;
  regularPrice: number;
  discountPrice: number | null;
  unitPrice: number;
  hasDiscount: boolean;
  lineSubtotal: number;
  lineDiscount: number;
  lineTotal: number;
  stockQuantity: number;
  isAvailable: boolean;
  itemAvailable: boolean;
  unavailableReason: string | null;
  store: {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
  } | null;
}

export interface CartStoreGroupDTO {
  storeId: string;
  storeName: string;
  storeSlug: string;
  items: CartItemDTO[];
  subtotal: number;
  discountAmount: number;
  netSubtotal: number;
  deliveryCharge: number;
  totalAmount: number;
}

export interface CartSummaryDTO {
  totalItemsCount: number;
  uniqueItemsCount: number;
  storeCount: number;
  subtotal: number;
  discountAmount: number;
  deliveryCharge: number;
  deliveryRule: {
    perStoreCharge: number;
    freeDeliveryThreshold: number;
  };
  totalPayable: number;
  hasUnavailableItems: boolean;
}

export interface CartDTO {
  items: CartItemDTO[];
  storeGroups: CartStoreGroupDTO[];
  summary: CartSummaryDTO;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  image: string;
  unit: string;
  quantity: number;
  regularPrice: number;
  discountPrice: number | null;
  unitPrice: number;
  lineSubtotal: number;
  lineDiscount: number;
  lineTotal: number;
}

export interface DeliveryInfo {
  recipientName: string;
  contactNumber: string;
  deliveryAddress: string;
  postcode?: string;
  deliveryNotes?: string;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  checkoutGroupId: string;
  customer:
    | string
    | {
        id: string;
        name: string;
        email: string;
      };
  store:
    | string
    | {
        id: string;
        name: string;
        slug: string;
        logo: string;
        address?: StoreAddress;
      };
  items: OrderItemSnapshot[];
  deliveryInfo: DeliveryInfo;
  subtotal: number;
  discountAmount: number;
  deliveryCharge: number;
  totalAmount: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  transactionId: string | null;
  cancelledAt: string | null;
  cancelledBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SiblingOrderSummary {
  id: string;
  orderNumber: string;
  storeName: string;
  orderStatus: OrderStatus;
  totalAmount: number;
}

export interface CustomerOverviewData {
  metrics: {
    totalOrders: number;
    pendingOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    inProgressOrders: number;
  };
  recentOrders: OrderDTO[];
}

export interface CheckoutPayload {
  recipientName: string;
  contactNumber: string;
  deliveryAddress: string;
  postcode: string;
  deliveryNotes?: string;
  idempotencyKey?: string;
}

export interface CheckoutResult {
  checkoutGroupId: string;
  orders: OrderDTO[];
  duplicatePrevented: boolean;
  transactionMode: string;
}
