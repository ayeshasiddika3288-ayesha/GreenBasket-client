import type { OrderStatus, PaymentStatus } from "@/types/customer";

export type GatewayMethod = "sslcommerz" | "cod";

export type GatewayTransactionStatus =
  | "initiated"
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export interface PaymentOrderRef {
  id: string;
  orderNumber: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  totalAmount: number;
}

export interface CustomerPaymentDTO {
  id: string;
  checkoutGroupId: string;
  amount: number;
  currency: string;
  paymentMethod: GatewayMethod;
  paymentStatus: GatewayTransactionStatus;
  transactionId: string;
  paidAt: string | null;
  orders: PaymentOrderRef[];
  createdAt: string;
  updatedAt: string;
}

export interface SslcommerzInitiateResponse {
  checkoutGroupId: string;
  transactionId: string;
  amount: number;
  currency: string;
  gatewayPageURL: string;
}

export interface PaymentGroupStatusResponse {
  payment: CustomerPaymentDTO | null;
  orders: PaymentOrderRef[];
}
