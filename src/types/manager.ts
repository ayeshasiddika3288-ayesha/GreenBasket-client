import type { UserStatus } from "@/types/auth";
import type {
  PaginationMeta,
  Product,
  StoreAddress,
  StoreContact,
} from "@/types/catalog";

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface ManagerProduct extends Product {
  stockStatus: StockStatus;
  lowStockThreshold: number;
}

export interface ManagerStore {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo: string;
  address: StoreAddress;
  contact: StoreContact;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ManagerOverviewData {
  store: {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
  };
  lowStockThreshold: number;
  metrics: {
    totalProducts: number;
    availableProducts: number;
    lowStockProducts: number;
    outOfStockProducts: number;
    totalOrders: number | null;
    pendingOrders: number | null;
    completedOrders: number | null;
    totalSales: number | null;
  };
  charts: {
    inventoryBreakdown: Array<{ status: string; count: number }>;
    productsByCategory: Array<{ category: string; products: number }>;
  };
  modules: {
    ordersReady: boolean;
    paymentsReady: boolean;
  };
}

export type ManagerOrderStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "ready_for_delivery"
  | "out_for_delivery"
  | "delivered";

export interface ManagerOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  orderDate: string;
  totalAmount: number;
  paymentStatus: string;
  status: ManagerOrderStatus;
}

export interface ManagerProfile {
  id: string;
  name: string;
  email: string;
  photoURL: string;
  role: "store_manager";
  status: UserStatus;
  assignedStore: {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
  } | null;
}

export interface ManagerProductListResponse {
  products: ManagerProduct[];
  pagination: PaginationMeta;
}

export interface UpdateManagerStorePayload {
  name?: string;
  description?: string;
  logo?: string;
  address?: StoreAddress;
  contact?: StoreContact;
}
