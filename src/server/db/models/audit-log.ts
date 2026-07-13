import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const auditLogSchema = new Schema({
  actorId: { type: Schema.Types.ObjectId, ref: "User", index: true },
  action: { type: String, required: true, index: true },
  resourceType: { type: String, required: true, index: true },
  resourceId: String,
  before: Schema.Types.Mixed,
  after: Schema.Types.Mixed,
  ipAddress: String,
  userAgent: String,
  success: { type: Boolean, default: true },
}, { timestamps: { createdAt: true, updatedAt: false } });
auditLogSchema.index({ resourceType: 1, resourceId: 1, createdAt: -1 });
export type AuditLogDocument = InferSchemaType<typeof auditLogSchema>;
export const AuditLogModel = (models.AuditLog as Model<AuditLogDocument>) || model<AuditLogDocument>("AuditLog", auditLogSchema);
