export interface StoreAddress {
  street?: string;
  area?: string;
  city?: string;
  postalCode?: string;
  country?: string;
}

export interface StoreContact {
  phone?: string;
  email?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  image: string;
  description?: string;
  isActive?: boolean;
}

export interface Store {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo: string;
  address?: StoreAddress;
  contact?: StoreContact;
  isActive?: boolean;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  image: string;
  unit: string;
  regularPrice: number;
  discountPrice: number | null;
  effectivePrice: number;
  hasDiscount: boolean;
  discountPercentage: number;
  stockQuantity: number;
  isAvailable: boolean;
  inStock: boolean;
  category: Category | null;
  store: Store | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalProducts: number;
  limit: number;
}

export interface ProductListResponse {
  products: Product[];
  pagination: PaginationMeta;
}

export type ProductSortOption =
  | "newest"
  | "price_asc"
  | "price_desc"
  | "discount_desc"
  | "name_asc";

export type AvailabilityFilter = "all" | "in_stock" | "out_of_stock";

export interface ProductQueryParams {
  search?: string;
  category?: string;
  store?: string;
  minPrice?: string;
  maxPrice?: string;
  availability?: AvailabilityFilter;
  onOffer?: boolean;
  sort?: ProductSortOption;
  page?: number;
  limit?: number;
}
