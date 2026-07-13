import { InferSchemaType, Model, Schema, model, models } from "mongoose";
const invoiceSchema = new Schema({
  invoiceNumber: { type: String, required: true, unique: true, index: true },
  orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
  status: { type: String, enum: ["DRAFT", "ISSUED", "PAID", "VOID"], default: "DRAFT", index: true },
  issuedAt: Date, dueAt: Date, paidAt: Date,
  document: { publicId: String, secureUrl: String, bytes: Number, format: String },
}, { timestamps: true, optimisticConcurrency: true });
export type InvoiceDocument = InferSchemaType<typeof invoiceSchema>;
export const InvoiceModel = (models.Invoice as Model<InvoiceDocument>) || model<InvoiceDocument>("Invoice", invoiceSchema);
