import type { AuthUser, UserStatus } from "@/types/auth";
import type { StoreAddress, StoreContact } from "@/types/catalog";

export interface AdminOverviewMetrics {
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  activeStores: number;
  inactiveStores: number;
  totalProducts: number;
  availableProducts: number;
  totalOrders: number | null;
  pendingOrders: number | null;
  deliveredOrders: number | null;
  totalRevenue: number | null;
}

export interface CategoryProductChartDatum {
  category: string;
  products: number;
}

export interface StatusCountDatum {
  status: string;
  count: number;
}

export interface AdminOverviewData {
  metrics: AdminOverviewMetrics;
  charts: {
    productsByCategory: CategoryProductChartDatum[];
    storeManagerStatus: StatusCountDatum[];
    storeStatus: StatusCountDatum[];
  };
  modules: {
    ordersReady: boolean;
    paymentsReady: boolean;
  };
}

export interface AdminStoreManager {
  id: string;
  name: string;
  email: string;
  photoURL: string;
  role: "store_manager";
  status: UserStatus;
  assignedStore: {
    id: string;
    name: string | null;
    slug: string | null;
    isActive: boolean | null;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminStore {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo: string;
  address: StoreAddress;
  contact: StoreContact;
  isActive: boolean;
  manager: {
    id: string;
    name: string | null;
    email: string | null;
    status: UserStatus | null;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminTransaction {
  id: string;
  transactionId: string;
  checkoutGroupId: string;
  orderNumbers: string[];
  customerName: string;
  customerEmail: string;
  paymentMethod: "sslcommerz" | "cod";
  amount: number;
  currency: string;
  paymentStatus: string;
  paidAt: string | null;
  createdAt: string;
}

export interface AdminPagination {
  currentPage: number;
  totalPages: number;
  limit: number;
  totalManagers?: number;
  totalStores?: number;
  totalTransactions?: number;
}

export interface CreateStorePayload {
  name: string;
  description?: string;
  logo?: string;
  address?: StoreAddress;
  contact?: StoreContact;
  managerId?: string | null;
  isActive?: boolean;
}

export type UpdateStorePayload = Partial<CreateStorePayload>;

export interface UpdateAdminProfilePayload {
  name?: string;
  photoURL?: string;
}

export type AdminProfileResponse = {
  profile: AuthUser;
};
