import { Request, Response, NextFunction } from 'express';
import { OrderStatus, PaymentStatus, Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import { calculateLineTax, fromPaise } from '../utils/money';
import { generateNextInvoiceNumber, generateOrderNumber } from '../utils/invoiceNumber';
import { canTransitionOrderStatus } from '../utils/orderStateMachine';

export async function createOrder(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    const {
      billingName,
      billingCompany,
      billingEmail,
      billingPhone,
      billingAddress,
      billingCity,
      billingState,
      billingStateCode,
      billingPinCode,
      billingGstin,
      notes,
    } = req.body;

    const isInterState = billingStateCode !== env.company.stateCode;

    const result = await prisma.$transaction(async (tx) => {
      const cart = await tx.cart.findUnique({
        where: { userId },
        include: {
          items: {
            include: { service: true },
          },
        },
      });

      if (!cart || cart.items.length === 0) {
        throw new AppError('Your cart is empty.', 400);
      }

      let subtotalPaise = 0;
      let cgstPaise = 0;
      let sgstPaise = 0;
      let igstPaise = 0;

      const computedItems = cart.items.map((item) => {
        if (!item.service.isActive) {
          throw new AppError(`Service "${item.service.name}" is no longer available.`, 400);
        }
        const tax = calculateLineTax({
          unitPrice: item.service.price,
          quantity: item.quantity,
          gstRate: item.service.gstRate,
          isInterState,
        });

        subtotalPaise += tax.taxablePaise;
        cgstPaise += tax.cgstPaise;
        sgstPaise += tax.sgstPaise;
        igstPaise += tax.igstPaise;

        return {
          serviceId: item.serviceId,
          serviceName: item.service.name,
          sacCode: item.service.sacCode,
          description: item.service.description,
          unitPrice: item.service.price,
          quantity: item.quantity,
          gstRate: item.service.gstRate,
          taxableAmt: tax.taxableAmt,
          cgstAmt: tax.cgstAmt,
          sgstAmt: tax.sgstAmt,
          igstAmt: tax.igstAmt,
          totalAmt: tax.totalAmt,
        };
      });

      const gstTotalPaise = cgstPaise + sgstPaise + igstPaise;
      const grandTotalPaise = subtotalPaise + gstTotalPaise;

      const order = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId,
          status: OrderStatus.CONFIRMED,
          paymentStatus: PaymentStatus.PAID,
          subtotal: fromPaise(subtotalPaise),
          cgstTotal: fromPaise(cgstPaise),
          sgstTotal: fromPaise(sgstPaise),
          igstTotal: fromPaise(igstPaise),
          gstTotal: fromPaise(gstTotalPaise),
          grandTotal: fromPaise(grandTotalPaise),
          billingName,
          billingCompany: billingCompany || null,
          billingEmail,
          billingPhone,
          billingAddress,
          billingCity,
          billingState,
          billingStateCode,
          billingPinCode,
          billingGstin: billingGstin || null,
          isInterState,
          notes: notes || null,
          items: {
            create: computedItems,
          },
          statusHistory: {
            create: [
              {
                fromStatus: null,
                toStatus: OrderStatus.PENDING,
                note: 'Order placed by client',
                changedBy: userId,
              },
              {
                fromStatus: OrderStatus.PENDING,
                toStatus: OrderStatus.CONFIRMED,
                note: 'Simulated payment confirmed',
                changedBy: userId,
              },
            ],
          },
        },
        include: { items: true },
      });

      const invoiceNumber = await generateNextInvoiceNumber(tx);

      const invoice = await tx.invoice.create({
        data: {
          invoiceNumber,
          orderId: order.id,
          companyName: env.company.name,
          companyGstin: env.company.gstin,
          companyStateCode: env.company.stateCode,
          companyAddress: env.company.address,
          customerName: billingName,
          customerCompany: billingCompany || null,
          customerAddress: `${billingAddress}, ${billingCity}`,
          customerState: billingState,
          customerStateCode: billingStateCode,
          customerPinCode: billingPinCode,
          customerGstin: billingGstin || null,
          isInterState,
          taxableTotal: fromPaise(subtotalPaise),
          cgstTotal: fromPaise(cgstPaise),
          sgstTotal: fromPaise(sgstPaise),
          igstTotal: fromPaise(igstPaise),
          gstTotal: fromPaise(gstTotalPaise),
          grandTotal: fromPaise(grandTotalPaise),
          paymentStatus: PaymentStatus.PAID,
          items: {
            create: computedItems.map((ci) => ({
              serviceName: ci.serviceName,
              sacCode: ci.sacCode,
              description: ci.description,
              quantity: ci.quantity,
              unitPrice: ci.unitPrice,
              gstRate: ci.gstRate,
              taxableAmt: ci.taxableAmt,
              cgstAmt: ci.cgstAmt,
              sgstAmt: ci.sgstAmt,
              igstAmt: ci.igstAmt,
              totalAmt: ci.totalAmt,
            })),
          },
        },
      });

      await tx.payment.create({
        data: {
          orderId: order.id,
          transactionId: `TXN-${Date.now()}-${order.id}`,
          method: 'SIMULATED_ONLINE',
          amount: fromPaise(grandTotalPaise),
          status: PaymentStatus.PAID,
        },
      });

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'ORDER_CREATED',
          entity: 'Order',
          entityId: String(order.id),
          details: `Order ${order.orderNumber} placed with Invoice ${invoice.invoiceNumber}`,
        },
      });

      return { order, invoice };
    });

    return res.status(201).json({
      success: true,
      message: 'Order placed and GST invoice generated successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export async function listOrders(req: Request, res: Response, next: NextFunction) {
  try {
    const isAdmin = req.user!.role === Role.ADMIN;
    const status = req.query.status as OrderStatus | undefined;
    const search = (req.query.search as string) || '';
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(50, Math.max(1, Number(req.query.limit || 20)));

    const where: Record<string, unknown> = {};
    if (!isAdmin) {
      where.userId = req.user!.userId;
    }
    if (status) {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { orderNumber: { contains: search } },
        { billingName: { contains: search } },
        { billingEmail: { contains: search } },
      ];
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: true,
          invoice: { select: { id: true, invoiceNumber: true } },
          user: { select: { id: true, fullName: true, email: true, companyName: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    return res.json({
      success: true,
      data: orders,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
}

export async function getOrderById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        invoice: { include: { items: true } },
        payments: true,
        refunds: { orderBy: { createdAt: 'desc' } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
        user: { select: { id: true, fullName: true, email: true, phone: true, companyName: true } },
      },
    });

    if (!order) {
      throw new AppError('Order not found.', 404);
    }

    if (req.user!.role !== Role.ADMIN && order.userId !== req.user!.userId) {
      throw new AppError('Access denied.', 403);
    }

    return res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const { status: newStatus, note } = req.body as { status: OrderStatus; note?: string };

    const updated = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id } });
      if (!order) {
        throw new AppError('Order not found.', 404);
      }

      if (!canTransitionOrderStatus(order.status, newStatus)) {
        throw new AppError(
          `Invalid order status transition from ${order.status} to ${newStatus}.`,
          400
        );
      }

      const updatedOrder = await tx.order.update({
        where: { id },
        data: { status: newStatus },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          fromStatus: order.status,
          toStatus: newStatus,
          note: note || `Status updated to ${newStatus}`,
          changedBy: req.user!.userId,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: req.user!.userId,
          action: 'ORDER_STATUS_UPDATED',
          entity: 'Order',
          entityId: String(id),
          details: `${order.status} -> ${newStatus}`,
        },
      });

      return updatedOrder;
    });

    return res.json({
      success: true,
      message: `Order status updated to ${newStatus}.`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}
