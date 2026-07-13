import { InferSchemaType, Model, Schema, model, models } from "mongoose";

const addressSchema = new Schema({
  label: { type: String, required: true, trim: true, maxlength: 50 },
  recipient: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  line1: { type: String, required: true, trim: true },
  line2: { type: String, trim: true },
  city: { type: String, required: true, trim: true },
  district: { type: String, trim: true },
  country: { type: String, default: "Uganda" },
  isDefault: { type: Boolean, default: false },
}, { _id: true, timestamps: true });

const userSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  phone: { type: String, unique: true, sparse: true, trim: true },
  firstName: { type: String, required: true, trim: true, maxlength: 80 },
  lastName: { type: String, required: true, trim: true, maxlength: 80 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["CUSTOMER", "ADMIN", "SUPER_ADMIN"], default: "CUSTOMER", index: true },
  status: { type: String, enum: ["ACTIVE", "SUSPENDED", "DELETED"], default: "ACTIVE", index: true },
  emailVerifiedAt: Date,
  lastLoginAt: Date,
  passwordResetVersion: { type: Number, default: 0 },
  adminPermissions: [{ type: String }],
  createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  addresses: [addressSchema],
}, { timestamps: true, optimisticConcurrency: true });

userSchema.index({ role: 1, status: 1 });
export type UserDocument = InferSchemaType<typeof userSchema>;
export const UserModel = (models.User as Model<UserDocument>) || model<UserDocument>("User", userSchema);
