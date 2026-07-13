import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const cartSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", unique: true, sparse: true, index: true },
  sessionId: { type: String, unique: true, sparse: true, index: true },
  items: [{ productId: { type: Schema.Types.ObjectId, ref: "Product", required: true }, quantity: { type: Number, min: 1, max: 50, required: true } }],
  expiresAt: { type: Date, index: { expires: 0 } },
}, { timestamps: true });
export type CartDocument = InferSchemaType<typeof cartSchema>;
export const CartModel = (models.Cart as Model<CartDocument>) || model<CartDocument>("Cart", cartSchema);
