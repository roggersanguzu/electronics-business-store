import { z } from "zod";
const cloudinaryImageSchema = z.object({
  publicId: z.string().min(1).max(300),
  secureUrl: z.url().refine((value) => value.startsWith("https://res.cloudinary.com/"), "Image must be hosted by Cloudinary"),
  alt: z.string().min(1).max(180),
  width: z.number().int().positive().optional(), height: z.number().int().positive().optional(),
  format: z.string().max(20).optional(), bytes: z.number().int().nonnegative().optional(), sortOrder: z.number().int().nonnegative().default(0),
});
export const productInputSchema = z.object({
  categoryId: z.string().min(1), sku: z.string().min(2).max(80), barcode: z.string().max(100).optional(),
  name: z.string().min(2).max(180), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), brand: z.string().min(1).max(100),
  description: z.string().min(10).max(5000), price: z.number().nonnegative(), costPrice: z.number().nonnegative().optional(), compareAtPrice: z.number().nonnegative().optional(),
  stockOnHand: z.number().int().nonnegative().default(0), lowStockThreshold: z.number().int().nonnegative().default(5),
  status: z.enum(["DRAFT", "ACTIVE", "ARCHIVED"]).default("DRAFT"), isFeatured: z.boolean().default(false), images: z.array(cloudinaryImageSchema).max(10).default([]),
});
export const categoryInputSchema = z.object({ name: z.string().min(2).max(100), slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), description: z.string().max(1000).optional(), isVisible: z.boolean().default(true), sortOrder: z.number().int().default(0) });
export const mediaAssetSchema = cloudinaryImageSchema.omit({ alt: true, sortOrder: true }).extend({ folder: z.string().startsWith("musema/"), resourceType: z.enum(["image", "video", "raw"]).default("image"), ownerType: z.enum(["PRODUCT", "CATEGORY", "INVOICE", "PROFILE", "UNASSIGNED"]).default("UNASSIGNED"), ownerId: z.string().optional() });
