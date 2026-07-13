import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const imageSchema = new Schema({
  publicId: { type: String, required: true },
  secureUrl: { type: String, required: true },
  alt: { type: String, required: true },
  width: Number,
  height: Number,
  format: String,
  bytes: Number,
  sortOrder: { type: Number, default: 0 },
}, { _id: true });
const productSchema = new Schema({
  categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
  sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
  barcode: { type: String, unique: true, sparse: true, trim: true },
  name: { type: String, required: true, trim: true, index: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  brand: { type: String, required: true, trim: true, index: true },
  description: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: 0 },
  costPrice: { type: Number, min: 0 },
  compareAtPrice: { type: Number, min: 0 },
  stockOnHand: { type: Number, default: 0, min: 0 },
  stockReserved: { type: Number, default: 0, min: 0 },
  lowStockThreshold: { type: Number, default: 5, min: 0 },
  status: { type: String, enum: ["DRAFT", "ACTIVE", "ARCHIVED"], default: "DRAFT", index: true },
  isFeatured: { type: Boolean, default: false, index: true },
  ratingAverage: { type: Number, default: 0, min: 0, max: 5 },
  ratingCount: { type: Number, default: 0, min: 0 },
  images: [imageSchema],
}, { timestamps: true, optimisticConcurrency: true });
productSchema.index({ name: "text", brand: "text", description: "text" });
productSchema.index({ categoryId: 1, status: 1 });
export type ProductDocument = InferSchemaType<typeof productSchema>;
export const ProductModel = (models.Product as Model<ProductDocument>) || model<ProductDocument>("Product", productSchema);
