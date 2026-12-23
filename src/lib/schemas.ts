import { z } from "zod";

export const orderSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  email: z.email().max(120),
  address: z.string().trim().min(8).max(240),
  items: z
    .array(
      z.object({
        slug: z.string().min(1).max(80),
        size: z.number().int().min(3).max(15),
        quantity: z.number().int().min(1).max(10),
      }),
    )
    .min(1)
    .max(20),
});

export const subscribeSchema = z.object({
  email: z.email().max(120),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().max(120),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.email().max(120),
  password: z.string().min(1).max(128),
});

export type OrderInput = z.infer<typeof orderSchema>;
