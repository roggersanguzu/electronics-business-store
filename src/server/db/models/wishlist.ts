import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const wishlistSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
  productIds: [{ type: Schema.Types.ObjectId, ref: "Product" }],
}, { timestamps: true });
export type WishlistDocument = InferSchemaType<typeof wishlistSchema>;
export const WishlistModel = (models.Wishlist as Model<WishlistDocument>) || model<WishlistDocument>("Wishlist", wishlistSchema);
