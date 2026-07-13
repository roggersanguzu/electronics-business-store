import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const contactMessageSchema = new Schema({
  name: { type: String, required: true, trim: true }, phone: String,
  email: { type: String, required: true, lowercase: true, trim: true },
  topic: { type: String, required: true }, message: { type: String, required: true },
  status: { type: String, enum: ["NEW", "IN_PROGRESS", "RESOLVED"], default: "NEW", index: true },
  assignedTo: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });
export type ContactMessageDocument = InferSchemaType<typeof contactMessageSchema>;
export const ContactMessageModel = (models.ContactMessage as Model<ContactMessageDocument>) || model<ContactMessageDocument>("ContactMessage", contactMessageSchema);
