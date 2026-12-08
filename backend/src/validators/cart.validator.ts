import { z } from 'zod';

export const addCartItemSchema = z.object({
  body: z.object({
    serviceId: z.coerce.number().int().positive('Valid serviceId is required'),
    quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(50).optional().default(1),
  }),
});

export const updateCartItemSchema = z.object({
  body: z.object({
    quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(50),
  }),
});
