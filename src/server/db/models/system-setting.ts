import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const systemSettingSchema = new Schema({
  key: { type: String, required: true, unique: true },
  value: { type: Schema.Types.Mixed, required: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });
export type SystemSettingDocument = InferSchemaType<typeof systemSettingSchema>;
export const SystemSettingModel = (models.SystemSetting as Model<SystemSettingDocument>) || model<SystemSettingDocument>("SystemSetting", systemSettingSchema);
