import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const paymentSchema = new Schema({
  orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
  transactionRef: { type: String, unique: true, sparse: true, index: true },
  provider: String,
  method: { type: String, enum: ["ONLINE", "PAY_ON_DELIVERY"], required: true },
  status: { type: String, enum: ["PENDING", "VERIFICATION", "PAID", "FAILED", "REFUNDED"], default: "PENDING", index: true },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, default: "UGX" },
  providerPayload: { type: Schema.Types.Mixed, select: false },
  verifiedBy: { type: Schema.Types.ObjectId, ref: "User" },
  verifiedAt: Date,
}, { timestamps: true, optimisticConcurrency: true });
export type PaymentDocument = InferSchemaType<typeof paymentSchema>;
export const PaymentModel = (models.Payment as Model<PaymentDocument>) || model<PaymentDocument>("Payment", paymentSchema);
