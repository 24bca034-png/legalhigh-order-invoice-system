import { z } from 'zod';

export const createServiceSchema = z.object({
  body: z.object({
    name: z.string().trim().min(3, 'Service name is required').max(180),
    category: z.string().trim().min(2, 'Category is required').max(100),
    description: z.string().trim().min(10, 'Description must be at least 10 characters'),
    price: z.coerce.number().positive('Price must be greater than 0'),
    gstRate: z.coerce.number().min(0, 'GST rate cannot be negative').max(28, 'GST rate cannot exceed 28%'),
    sacCode: z.string().trim().min(4).max(20).optional().default('998211'),
    isActive: z.boolean().optional().default(true),
  }),
});

export const updateServiceSchema = z.object({
  body: z.object({
    name: z.string().trim().min(3).max(180).optional(),
    category: z.string().trim().min(2).max(100).optional(),
    description: z.string().trim().min(10).optional(),
    price: z.coerce.number().positive().optional(),
    gstRate: z.coerce.number().min(0).max(28).optional(),
    sacCode: z.string().trim().min(4).max(20).optional(),
    isActive: z.boolean().optional(),
  }),
});
