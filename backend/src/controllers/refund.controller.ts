import { Request, Response, NextFunction } from 'express';
import { OrderStatus, PaymentStatus, RefundStatus, Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { fromPaise, toPaise } from '../utils/money';

export async function createRefundRequest(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    const { orderId, requestedAmount, reason } = req.body;

    const refund = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: { payments: true, refunds: true },
      });

      if (!order || order.userId !== userId) {
        throw new AppError('Order not found.', 404);
      }

      const hasPending = order.refunds.some((r) => r.status === RefundStatus.REQUESTED);
      if (hasPending) {
        throw new AppError('A refund request is already pending for this order.', 409);
      }

      const eligibleStatuses: OrderStatus[] = [
        OrderStatus.CONFIRMED,
        OrderStatus.PROCESSING,
        OrderStatus.COMPLETED,
        OrderStatus.PARTIALLY_REFUNDED,
      ];
      if (!eligibleStatuses.includes(order.status)) {
        throw new AppError(
          `Refund cannot be requested for an order in ${order.status} status.`,
          400
        );
      }

      const alreadyRefundedPaise = order.refunds
        .filter((r) => r.status === RefundStatus.PROCESSED)
        .reduce((sum, r) => sum + toPaise(r.approvedAmount ?? 0), 0);

      const grandTotalPaise = toPaise(order.grandTotal);
      const refundablePaise = grandTotalPaise - alreadyRefundedPaise;
      const requestedPaise = toPaise(requestedAmount);

      if (requestedPaise <= 0 || requestedPaise > refundablePaise) {
        throw new AppError(
          `Requested refund amount exceeds the remaining refundable amount of INR ${fromPaise(
            refundablePaise
          )}.`,
          400
        );
      }

      const created = await tx.refund.create({
        data: {
          orderId,
          userId,
          requestedAmount: fromPaise(requestedPaise),
          reason,
          status: RefundStatus.REQUESTED,
          isPartial: requestedPaise < refundablePaise,
        },
      });

      await tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.REFUND_REQUESTED },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          fromStatus: order.status,
          toStatus: OrderStatus.REFUND_REQUESTED,
          note: `Client requested refund of INR ${fromPaise(requestedPaise)}`,
          changedBy: userId,
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'REFUND_REQUESTED',
          entity: 'Refund',
          entityId: String(created.id),
          details: `Order ${order.orderNumber} refund requested: INR ${fromPaise(requestedPaise)}`,
        },
      });

      return created;
    });

    return res.status(201).json({
      success: true,
      message: 'Refund request submitted successfully.',
      data: refund,
    });
  } catch (err) {
    next(err);
  }
}

export async function listRefunds(req: Request, res: Response, next: NextFunction) {
  try {
    const isAdmin = req.user!.role === Role.ADMIN;
    const status = req.query.status as RefundStatus | undefined;

    const where: Record<string, unknown> = {};
    if (!isAdmin) {
      where.userId = req.user!.userId;
    }
    if (status) {
      where.status = status;
    }

    const refunds = await prisma.refund.findMany({
      where,
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            grandTotal: true,
            status: true,
          },
        },
        user: { select: { id: true, fullName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, data: refunds });
  } catch (err) {
    next(err);
  }
}

export async function processRefund(req: Request, res: Response, next: NextFunction) {
  try {
    const refundId = Number(req.params.id);
    const { action, approvedAmount, adminNote } = req.body as {
      action: 'APPROVE' | 'REJECT';
      approvedAmount?: number;
      adminNote?: string;
    };

    const result = await prisma.$transaction(async (tx) => {
      const refund = await tx.refund.findUnique({
        where: { id: refundId },
        include: {
          order: {
            include: { payments: true, refunds: true },
          },
        },
      });

      if (!refund) {
        throw new AppError('Refund request not found.', 404);
      }

      if (refund.status !== RefundStatus.REQUESTED) {
        throw new AppError(
          `This refund request has already been ${refund.status.toLowerCase()}.`,
          409
        );
      }

      if (action === 'REJECT') {
        const rejected = await tx.refund.update({
          where: { id: refundId },
          data: {
            status: RefundStatus.REJECTED,
            adminNote: adminNote || 'Refund request rejected by administrator.',
            processedAt: new Date(),
          },
        });

        await tx.order.update({
          where: { id: refund.orderId },
          data: { status: OrderStatus.COMPLETED },
        });

        await tx.orderStatusHistory.create({
          data: {
            orderId: refund.orderId,
            fromStatus: refund.order.status,
            toStatus: OrderStatus.COMPLETED,
            note: `Refund rejected: ${adminNote || 'No reason provided'}`,
            changedBy: req.user!.userId,
          },
        });

        return rejected;
      }

      // APPROVE (simulated refund processing)
      const alreadyRefundedPaise = refund.order.refunds
        .filter((r) => r.status === RefundStatus.PROCESSED)
        .reduce((sum, r) => sum + toPaise(r.approvedAmount ?? 0), 0);

      const grandTotalPaise = toPaise(refund.order.grandTotal);
      const refundablePaise = grandTotalPaise - alreadyRefundedPaise;
      const approvePaise =
        approvedAmount !== undefined ? toPaise(approvedAmount) : toPaise(refund.requestedAmount);

      if (approvePaise <= 0 || approvePaise > refundablePaise) {
        throw new AppError(
          `Approved amount exceeds remaining refundable balance of INR ${fromPaise(
            refundablePaise
          )}.`,
          400
        );
      }

      const totalRefundedAfterPaise = alreadyRefundedPaise + approvePaise;
      const isFullRefund = totalRefundedAfterPaise >= grandTotalPaise;
      const newOrderStatus = isFullRefund
        ? OrderStatus.REFUNDED
        : OrderStatus.PARTIALLY_REFUNDED;
      const newPaymentStatus = isFullRefund
        ? PaymentStatus.REFUNDED
        : PaymentStatus.PARTIALLY_REFUNDED;

      const processed = await tx.refund.update({
        where: { id: refundId },
        data: {
          status: RefundStatus.PROCESSED,
          approvedAmount: fromPaise(approvePaise),
          isPartial: !isFullRefund,
          adminNote: adminNote || 'Simulated refund processed.',
          processedAt: new Date(),
        },
      });

      await tx.order.update({
        where: { id: refund.orderId },
        data: {
          status: newOrderStatus,
          paymentStatus: newPaymentStatus,
        },
      });

      await tx.invoice.updateMany({
        where: { orderId: refund.orderId },
        data: { paymentStatus: newPaymentStatus },
      });

      if (refund.order.payments[0]) {
        await tx.payment.update({
          where: { id: refund.order.payments[0].id },
          data: {
            refundedAmt: fromPaise(totalRefundedAfterPaise),
            status: newPaymentStatus,
          },
        });
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: refund.orderId,
          fromStatus: refund.order.status,
          toStatus: newOrderStatus,
          note: `Simulated refund of INR ${fromPaise(approvePaise)} processed`,
          changedBy: req.user!.userId,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: req.user!.userId,
          action: 'REFUND_PROCESSED',
          entity: 'Refund',
          entityId: String(refundId),
          details: `Processed INR ${fromPaise(approvePaise)} for Order ${refund.order.orderNumber}`,
        },
      });

      return processed;
    });

    return res.json({
      success: true,
      message:
        action === 'APPROVE'
          ? 'Refund approved and processed (simulated).'
          : 'Refund request rejected.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}
