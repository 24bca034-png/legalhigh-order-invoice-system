import { z } from 'zod';
import { OrderStatus } from '@prisma/client';

export const createOrderSchema = z.object({
  body: z.object({
    billingName: z.string().trim().min(2, 'Billing name is required').max(120),
    billingCompany: z.string().trim().max(180).optional().or(z.literal('')),
    billingEmail: z.string().trim().email('Valid billing email is required').max(180),
    billingPhone: z.string().trim().min(8, 'Valid billing phone is required').max(20),
    billingAddress: z.string().trim().min(5, 'Billing address is required'),
    billingCity: z.string().trim().min(2, 'City is required').max(100),
    billingState: z.string().trim().min(2, 'State is required').max(100),
    billingStateCode: z.string().trim().length(2, '2-digit state code is required'),
    billingPinCode: z.string().trim().min(5, 'Valid PIN code is required').max(10),
    billingGstin: z
      .string()
      .trim()
      .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GSTIN format')
      .optional()
      .or(z.literal('')),
    notes: z.string().trim().max(500).optional().or(z.literal('')),
  }),
});

export const updateOrderStatusSchema = z.object({
  body: z.object({
    status: z.nativeEnum(OrderStatus),
    note: z.string().trim().max(255).optional(),
  }),
});
