import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const notificationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
  channel: { type: String, enum: ["IN_APP", "EMAIL", "SMS"], required: true },
  status: { type: String, enum: ["QUEUED", "SENT", "FAILED", "READ"], default: "QUEUED", index: true },
  template: { type: String, required: true },
  subject: String,
  recipient: { type: String, required: true },
  payload: { type: Schema.Types.Mixed, required: true },
  providerId: String,
  sentAt: Date, readAt: Date, error: String,
}, { timestamps: true });
notificationSchema.index({ status: 1, createdAt: 1 });
export type NotificationDocument = InferSchemaType<typeof notificationSchema>;
export const NotificationModel = (models.Notification as Model<NotificationDocument>) || model<NotificationDocument>("Notification", notificationSchema);
