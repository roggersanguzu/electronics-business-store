import { z } from "zod";

export const createOrderSchema = z.object({
  customer: z.object({
    name: z.string().min(2).max(120),
    email: z.email(),
    phone: z.string().min(9).max(20),
  }),
  deliveryAddress: z.object({
    line1: z.string().min(3).max(200),
    city: z.string().min(2).max(100),
    district: z.string().max(100).optional(),
  }),
  paymentMethod: z.enum(["ONLINE", "PAY_ON_DELIVERY"]),
  items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().positive().max(50) })).min(1).max(50),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
