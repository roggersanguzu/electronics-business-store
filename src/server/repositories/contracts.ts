import type { CreateOrderInput } from "@/server/validation/orders";
import type { Order, OrderStatus, Product } from "@/types";

export interface ProductRepository {
  list(input?: { query?: string; category?: string }): Promise<Product[]>;
  findById(id: string): Promise<Product | null>;
  reserveStock(productId: string, quantity: number, reference: string): Promise<void>;
  releaseStock(productId: string, quantity: number, reference: string): Promise<void>;
}

export interface OrderRepository {
  create(input: CreateOrderInput): Promise<Order>;
  findById(id: string): Promise<Order | null>;
  transition(id: string, status: OrderStatus, actorId: string): Promise<Order>;
}

export interface AuditRepository {
  record(input: { actorId?: string; action: string; resourceType: string; resourceId?: string; before?: unknown; after?: unknown; success?: boolean }): Promise<void>;
}

export interface NotificationGateway {
  sendOrderUpdate(input: { orderId: string; recipient: string; template: string; payload: Record<string, unknown> }): Promise<void>;
}
