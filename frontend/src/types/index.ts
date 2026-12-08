export type Role = 'ADMIN' | 'CLIENT';

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'REFUND_REQUESTED'
  | 'PARTIALLY_REFUNDED'
  | 'REFUNDED';

export type PaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'PARTIALLY_REFUNDED'
  | 'REFUNDED';

export type RefundStatus = 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'PROCESSED';

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  companyName?: string | null;
  gstin?: string | null;
  role: Role;
  isActive: boolean;
  createdAt?: string;
}

export interface Service {
  id: number;
  name: string;
  category: string;
  description: string;
  price: string;
  gstRate: string;
  sacCode: string;
  isActive: boolean;
}

export interface CartItem {
  id: number;
  serviceId: number;
  quantity: number;
  service: Service;
  lineTaxable: string;
  lineGst: string;
  lineTotal: string;
}

export interface Cart {
  id: number | null;
  items: CartItem[];
  subtotal: string;
  gstTotal: string;
  grandTotal: string;
}

export interface OrderItem {
  id: number;
  serviceName: string;
  sacCode: string;
  description: string;
  unitPrice: string;
  quantity: number;
  gstRate: string;
  taxableAmt: string;
  cgstAmt: string;
  sgstAmt: string;
  igstAmt: string;
  totalAmt: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: string;
  cgstTotal: string;
  sgstTotal: string;
  igstTotal: string;
  gstTotal: string;
  grandTotal: string;
  billingName: string;
  billingCompany?: string | null;
  billingEmail: string;
  billingPhone: string;
  billingAddress: string;
  billingCity: string;
  billingState: string;
  billingStateCode: string;
  billingPinCode: string;
  billingGstin?: string | null;
  isInterState: boolean;
  notes?: string | null;
  createdAt: string;
  items: OrderItem[];
  invoice?: { id: number; invoiceNumber: string } | null;
  statusHistory?: Array<{
    id: number;
    fromStatus: OrderStatus | null;
    toStatus: OrderStatus;
    note?: string | null;
    createdAt: string;
  }>;
  refunds?: Refund[];
  user?: { id: number; fullName: string; email: string; companyName?: string | null };
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  orderId: number;
  invoiceDate: string;
  companyName: string;
  companyGstin: string;
  companyStateCode: string;
  companyAddress: string;
  customerName: string;
  customerCompany?: string | null;
  customerAddress: string;
  customerState: string;
  customerStateCode: string;
  customerPinCode: string;
  customerGstin?: string | null;
  isInterState: boolean;
  taxableTotal: string;
  cgstTotal: string;
  sgstTotal: string;
  igstTotal: string;
  gstTotal: string;
  grandTotal: string;
  paymentStatus: PaymentStatus;
  items: OrderItem[];
  order?: { id: number; orderNumber: string; status: OrderStatus };
}

export interface Refund {
  id: number;
  orderId: number;
  userId: number;
  requestedAmount: string;
  approvedAmount?: string | null;
  reason: string;
  adminNote?: string | null;
  status: RefundStatus;
  isPartial: boolean;
  processedAt?: string | null;
  createdAt: string;
  order?: { id: number; orderNumber: string; grandTotal: string; status: OrderStatus };
  user?: { id: number; fullName: string; email: string };
}
