import { OrderStatus } from '@prisma/client';

const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  CONFIRMED: [OrderStatus.PROCESSING, OrderStatus.CANCELLED, OrderStatus.REFUND_REQUESTED],
  PROCESSING: [OrderStatus.COMPLETED, OrderStatus.CANCELLED, OrderStatus.REFUND_REQUESTED],
  COMPLETED: [OrderStatus.REFUND_REQUESTED],
  CANCELLED: [],
  REFUND_REQUESTED: [
    OrderStatus.PARTIALLY_REFUNDED,
    OrderStatus.REFUNDED,
    OrderStatus.COMPLETED,
    OrderStatus.CONFIRMED,
  ],
  PARTIALLY_REFUNDED: [OrderStatus.REFUND_REQUESTED, OrderStatus.REFUNDED],
  REFUNDED: [],
};

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  if (from === to) return false;
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

export function getAllowedNextStatuses(current: OrderStatus): OrderStatus[] {
  return ALLOWED_TRANSITIONS[current] ?? [];
}
