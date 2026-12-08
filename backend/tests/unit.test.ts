import { OrderStatus } from '@prisma/client';
import { calculateLineTax, toPaise, fromPaise } from '../src/utils/money';
import { canTransitionOrderStatus } from '../src/utils/orderStateMachine';

describe('Money & GST Calculation Unit Tests', () => {
  test('converts rupees to paise and back without floating-point errors', () => {
    expect(toPaise('19.99')).toBe(1999);
    expect(toPaise(0.1) + toPaise(0.2)).toBe(30);
    expect(fromPaise(30)).toBe('0.30');
  });

  test('calculates intra-state GST (CGST + SGST) accurately', () => {
    const res = calculateLineTax({
      unitPrice: '12000.00',
      quantity: 2,
      gstRate: '18.00',
      isInterState: false,
    });
    expect(res.taxableAmt).toBe('24000.00');
    expect(res.cgstAmt).toBe('2160.00');
    expect(res.sgstAmt).toBe('2160.00');
    expect(res.igstAmt).toBe('0.00');
    expect(res.gstAmt).toBe('4320.00');
    expect(res.totalAmt).toBe('28320.00');
  });

  test('calculates inter-state GST (IGST) accurately', () => {
    const res = calculateLineTax({
      unitPrice: '15000.00',
      quantity: 1,
      gstRate: '12.00',
      isInterState: true,
    });
    expect(res.taxableAmt).toBe('15000.00');
    expect(res.cgstAmt).toBe('0.00');
    expect(res.sgstAmt).toBe('0.00');
    expect(res.igstAmt).toBe('1800.00');
    expect(res.totalAmt).toBe('16800.00');
  });
});

describe('Order State Machine Unit Tests', () => {
  test('allows valid status transitions', () => {
    expect(canTransitionOrderStatus(OrderStatus.PENDING, OrderStatus.CONFIRMED)).toBe(true);
    expect(canTransitionOrderStatus(OrderStatus.CONFIRMED, OrderStatus.PROCESSING)).toBe(true);
    expect(canTransitionOrderStatus(OrderStatus.PROCESSING, OrderStatus.COMPLETED)).toBe(true);
  });

  test('prevents invalid status transitions', () => {
    expect(canTransitionOrderStatus(OrderStatus.COMPLETED, OrderStatus.PENDING)).toBe(false);
    expect(canTransitionOrderStatus(OrderStatus.CANCELLED, OrderStatus.CONFIRMED)).toBe(false);
    expect(canTransitionOrderStatus(OrderStatus.REFUNDED, OrderStatus.COMPLETED)).toBe(false);
  });
});
