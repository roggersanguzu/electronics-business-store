import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const mediaAssetSchema = new Schema({
  publicId: { type: String, required: true, unique: true, index: true },
  secureUrl: { type: String, required: true },
  resourceType: { type: String, enum: ["image", "video", "raw"], default: "image" },
  format: String, width: Number, height: Number, bytes: Number,
  folder: { type: String, required: true },
  ownerType: { type: String, enum: ["PRODUCT", "CATEGORY", "INVOICE", "PROFILE", "UNASSIGNED"], default: "UNASSIGNED", index: true },
  ownerId: { type: Schema.Types.ObjectId, index: true },
  uploadedBy: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });
export type MediaAssetDocument = InferSchemaType<typeof mediaAssetSchema>;
export const MediaAssetModel = (models.MediaAsset as Model<MediaAssetDocument>) || model<MediaAssetDocument>("MediaAsset", mediaAssetSchema);
