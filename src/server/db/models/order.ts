import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const orderItemSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  sku: { type: String, required: true },
  productName: { type: String, required: true },
  imageUrl: String,
  unitPrice: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
  lineTotal: { type: Number, required: true, min: 0 },
}, { _id: true });
const statusHistorySchema = new Schema({
  status: { type: String, enum: ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"], required: true },
  note: String,
  actorId: { type: Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
}, { _id: true });
const orderSchema = new Schema({
  orderNumber: { type: String, required: true, unique: true, index: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true, lowercase: true },
  customerPhone: { type: String, required: true },
  deliveryAddress: {
    line1: { type: String, required: true }, line2: String, city: { type: String, required: true }, district: String, country: { type: String, default: "Uganda" },
  },
  deliveryNotes: String,
  items: { type: [orderItemSchema], required: true },
  subtotal: { type: Number, required: true, min: 0 },
  deliveryFee: { type: Number, default: 0, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  total: { type: Number, required: true, min: 0 },
  currency: { type: String, default: "UGX" },
  status: { type: String, enum: ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"], default: "PENDING", index: true },
  paymentMethod: { type: String, enum: ["ONLINE", "PAY_ON_DELIVERY"], required: true },
  paymentStatus: { type: String, enum: ["PENDING", "VERIFICATION", "PAID", "FAILED", "REFUNDED"], default: "PENDING", index: true },
  confirmedAt: Date, shippedAt: Date, deliveredAt: Date, cancelledAt: Date,
  statusHistory: [statusHistorySchema],
}, { timestamps: true, optimisticConcurrency: true });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ userId: 1, createdAt: -1 });
export type OrderDocument = InferSchemaType<typeof orderSchema>;
export const OrderModel = (models.Order as Model<OrderDocument>) || model<OrderDocument>("Order", orderSchema);
