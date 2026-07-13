export type UserRole = "CUSTOMER" | "ADMIN" | "SUPER_ADMIN";
export type StockStatus = "available" | "low-stock" | "out-of-stock";
export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "verification" | "paid" | "failed" | "refunded";

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  previousPrice?: number;
  stock: number;
  stockReserved: number;
  lowStockThreshold: number;
  status: StockStatus;
  image: string;
  description: string;
  featured?: boolean;
  rating: number;
}

export interface Order {
  id: string;
  customer: string;
  total: number;
  placedAt: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  items: number;
}

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  count: number;
  image?: string;
}
