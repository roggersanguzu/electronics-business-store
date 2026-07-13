import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const categorySchema = new Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, trim: true, default: "" },
  image: { publicId: String, secureUrl: String, width: Number, height: Number, format: String },
  isVisible: { type: Boolean, default: true, index: true },
  sortOrder: { type: Number, default: 0 },
}, { timestamps: true, optimisticConcurrency: true });
export type CategoryDocument = InferSchemaType<typeof categorySchema>;
export const CategoryModel = (models.Category as Model<CategoryDocument>) || model<CategoryDocument>("Category", categorySchema);
