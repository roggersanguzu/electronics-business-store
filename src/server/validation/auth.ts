import { z } from "zod";
export const registerSchema=z.object({firstName:z.string().min(2).max(80),lastName:z.string().min(2).max(80),phone:z.string().min(9).max(20),email:z.email(),password:z.string().min(8).max(128).regex(/[0-9]/,"Password must contain a number")});
export const loginSchema=z.object({email:z.email(),password:z.string().min(1).max(128)});
