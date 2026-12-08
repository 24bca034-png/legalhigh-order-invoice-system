import { z } from 'zod';

export const createRefundSchema = z.object({
  body: z.object({
    orderId: z.coerce.number().int().positive('Valid orderId is required'),
    requestedAmount: z.coerce.number().positive('Refund amount must be greater than 0'),
    reason: z.string().trim().min(10, 'Please provide a detailed refund reason (min 10 chars)').max(1000),
  }),
});

export const processRefundSchema = z.object({
  body: z.object({
    action: z.enum(['APPROVE', 'REJECT']),
    approvedAmount: z.coerce.number().positive().optional(),
    adminNote: z.string().trim().max(500).optional(),
  }),
});
