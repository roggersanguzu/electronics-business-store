import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const webhookEventSchema = new Schema({
  provider: { type: String, required: true },
  eventId: { type: String, required: true },
  type: { type: String, required: true },
  payload: { type: Schema.Types.Mixed, required: true, select: false },
  status: { type: String, enum: ["RECEIVED", "PROCESSED", "FAILED"], default: "RECEIVED" },
  error: String, processedAt: Date,
}, { timestamps: true });
webhookEventSchema.index({ provider: 1, eventId: 1 }, { unique: true });
export type WebhookEventDocument = InferSchemaType<typeof webhookEventSchema>;
export const WebhookEventModel = (models.WebhookEvent as Model<WebhookEventDocument>) || model<WebhookEventDocument>("WebhookEvent", webhookEventSchema);
