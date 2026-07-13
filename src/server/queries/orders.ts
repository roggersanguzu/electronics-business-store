import { connectMongo } from "@/server/db/mongodb";
import { OrderModel } from "@/server/db/models/order";
import type { Order, OrderStatus, PaymentStatus } from "@/types";

type LeanOrder = { _id: unknown; orderNumber: string; customerName: string; total: number; createdAt: Date; status: string; paymentStatus: string; items: unknown[] };
const orderStatus = (status: string) => status.toLowerCase() as OrderStatus;
const paymentStatus = (status: string) => status.toLowerCase() as PaymentStatus;
export function toOrder(record: LeanOrder): Order {
  return { id: record.orderNumber, customer: record.customerName, total: record.total, placedAt: record.createdAt.toISOString(), status: orderStatus(record.status), paymentStatus: paymentStatus(record.paymentStatus), items: record.items.length };
}
export async function listOrders(input: { userId?: string; limit?: number } = {}) {
  await connectMongo();
  const filter = input.userId ? { userId: input.userId } : {};
  const records = await OrderModel.find(filter).sort({ createdAt: -1 }).limit(input.limit ?? 100).lean();
  return (records as unknown as LeanOrder[]).map(toOrder);
}
export async function getOrderByNumber(orderNumber: string, userId?: string) {
  await connectMongo();
  const record = await OrderModel.findOne({ orderNumber, ...(userId ? { userId } : {}) }).lean();
  return record ? toOrder(record as unknown as LeanOrder) : null;
}
