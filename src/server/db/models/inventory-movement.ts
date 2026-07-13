import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const inventoryMovementSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
  type: { type: String, enum: ["PURCHASE", "SALE", "RETURN", "ADJUSTMENT", "RESERVATION", "RELEASE"], required: true },
  quantity: { type: Number, required: true },
  balanceAfter: { type: Number, required: true, min: 0 },
  reference: String,
  note: String,
  actorId: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });
inventoryMovementSchema.index({ productId: 1, createdAt: -1 });
export type InventoryMovementDocument = InferSchemaType<typeof inventoryMovementSchema>;
export const InventoryMovementModel = (models.InventoryMovement as Model<InventoryMovementDocument>) || model<InventoryMovementDocument>("InventoryMovement", inventoryMovementSchema);
