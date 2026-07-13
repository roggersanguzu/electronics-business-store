import mongoose from "mongoose";
import { connectMongo } from "@/server/db/mongodb";
import { AuditLogModel } from "@/server/db/models/audit-log";
import { CartModel } from "@/server/db/models/cart";
import { InventoryMovementModel } from "@/server/db/models/inventory-movement";
import { OrderModel } from "@/server/db/models/order";
import { PaymentModel } from "@/server/db/models/payment";
import { ProductModel } from "@/server/db/models/product";
import { env } from "@/server/config/env";
import { sendTransactionalEmail } from "@/server/integrations/resend";
import { rateLimit } from "@/server/integrations/redis";
import type { CreateOrderInput } from "@/server/validation/orders";
import { assertOrderTransition } from "@/server/orders/workflow";
import type { OrderStatus } from "@/types";

export async function createOrder(input: CreateOrderInput, context: { userId?: string; cartSessionId?: string; ipAddress?: string }) {
  const checkoutLimit = await rateLimit(`order-service:${context.cartSessionId ?? input.customer.email.toLowerCase()}`, 5, 60);
  if (!checkoutLimit.allowed) throw new Error("RATE_LIMITED");
  await connectMongo();
  const session = await mongoose.startSession();
  let createdOrder: InstanceType<typeof OrderModel> | null = null;
  try {
    await session.withTransaction(async () => {
      const ids = input.items.map((item) => new mongoose.Types.ObjectId(item.productId));
      const products = await ProductModel.find({ _id: { $in: ids }, status: "ACTIVE" }).session(session);
      if (products.length !== ids.length) throw new Error("PRODUCT_NOT_FOUND");
      const snapshots = [];
      let subtotal = 0;
      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      for (const requested of input.items) {
        const product = products.find((item) => String(item._id) === requested.productId);
        if (!product) throw new Error("PRODUCT_NOT_FOUND");
        const updated = await ProductModel.findOneAndUpdate(
          { _id: product._id, $expr: { $gte: [{ $subtract: ["$stockOnHand", "$stockReserved"] }, requested.quantity] } },
          { $inc: { stockReserved: requested.quantity } }, { returnDocument: "after", session },
        );
        if (!updated) throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
        const lineTotal = product.price * requested.quantity;
        subtotal += lineTotal;
        snapshots.push({ productId: product._id, sku: product.sku, productName: product.name, imageUrl: product.images[0]?.secureUrl, unitPrice: product.price, quantity: requested.quantity, lineTotal });
        await InventoryMovementModel.create([{ productId: product._id, type: "RESERVATION", quantity: requested.quantity, balanceAfter: updated.stockOnHand - updated.stockReserved, reference: orderNumber }], { session });
      }
      const [order] = await OrderModel.create([{ orderNumber, userId: context.userId, customerName: input.customer.name, customerEmail: input.customer.email, customerPhone: input.customer.phone, deliveryAddress: input.deliveryAddress, items: snapshots, subtotal, total: subtotal, paymentMethod: input.paymentMethod, statusHistory: [{ status: "PENDING", note: "Order placed" }] }], { session });
      createdOrder = order;
      await PaymentModel.create([{ orderId: order._id, method: input.paymentMethod, status: "PENDING", amount: subtotal }], { session });
      if (context.cartSessionId) await CartModel.deleteOne({ sessionId: context.cartSessionId }).session(session);
      await AuditLogModel.create([{ action: "ORDER_CREATED", resourceType: "Order", resourceId: String(order._id), after: { orderNumber, total: subtotal }, ipAddress: context.ipAddress }], { session });
    });
  } finally { await session.endSession(); }
  if (!createdOrder) throw new Error("ORDER_CREATION_FAILED");
  const order = createdOrder as InstanceType<typeof OrderModel>;
  if (env("RESEND_API_KEY")) {
    await sendTransactionalEmail({ to: input.customer.email, subject: `Order ${order.orderNumber} received`, template: "order-received", payload: { orderNumber: order.orderNumber, total: order.total }, html: `<h1>Order received</h1><p>We received order <strong>${order.orderNumber}</strong>. We will confirm stock and contact you with the next step.</p>` }).catch(() => undefined);
  }
  return order.toObject();
}

export async function transitionOrder(orderNumber: string, nextStatus: OrderStatus, actorId?: string) {
  await connectMongo();
  const session = await mongoose.startSession();
  let result: InstanceType<typeof OrderModel> | null = null;
  try { await session.withTransaction(async () => {
    const order = await OrderModel.findOne({ orderNumber }).session(session);
    if (!order) throw new Error("ORDER_NOT_FOUND");
    const current = order.status.toLowerCase() as OrderStatus;
    assertOrderTransition(current, nextStatus);
    const upper = nextStatus.toUpperCase() as typeof order.status;
    if (nextStatus === "cancelled") {
      for (const item of order.items) {
        const product = await ProductModel.findByIdAndUpdate(item.productId, { $inc: { stockReserved: -item.quantity } }, { returnDocument: "after", session });
        if (product) await InventoryMovementModel.create([{ productId: item.productId, type: "RELEASE", quantity: item.quantity, balanceAfter: product.stockOnHand - product.stockReserved, reference: orderNumber, actorId }], { session });
      }
      order.cancelledAt = new Date();
    }
    if (nextStatus === "delivered") {
      for (const item of order.items) {
        const product = await ProductModel.findByIdAndUpdate(item.productId, { $inc: { stockOnHand: -item.quantity, stockReserved: -item.quantity } }, { returnDocument: "after", session });
        if (product) await InventoryMovementModel.create([{ productId: item.productId, type: "SALE", quantity: -item.quantity, balanceAfter: product.stockOnHand - product.stockReserved, reference: orderNumber, actorId }], { session });
      }
      order.deliveredAt = new Date();
    }
    if (nextStatus === "confirmed") order.confirmedAt = new Date();
    if (nextStatus === "shipped") order.shippedAt = new Date();
    order.status = upper;
    order.statusHistory.push({ status: upper, actorId: actorId as never, createdAt: new Date() });
    await order.save({ session });
    await AuditLogModel.create([{ actorId, action: "ORDER_STATUS_CHANGED", resourceType: "Order", resourceId: String(order._id), before: { status: current }, after: { status: nextStatus } }], { session });
    result = order;
  }); } finally { await session.endSession(); }
  if (!result) throw new Error("ORDER_UPDATE_FAILED");
  return (result as InstanceType<typeof OrderModel>).toObject();
}
