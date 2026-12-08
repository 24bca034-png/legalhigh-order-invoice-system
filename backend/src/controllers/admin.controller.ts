import { Request, Response, NextFunction } from 'express';
import { OrderStatus, RefundStatus, Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { fromPaise, toPaise } from '../utils/money';

export async function getAdminDashboard(_req: Request, res: Response, next: NextFunction) {
  try {
    const [
      totalOrders,
      pendingOrders,
      completedOrders,
      totalClients,
      pendingRefunds,
      orders,
      recentTransactions,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({
        where: { status: { in: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PROCESSING] } },
      }),
      prisma.order.count({ where: { status: OrderStatus.COMPLETED } }),
      prisma.user.count({ where: { role: Role.CLIENT } }),
      prisma.refund.count({ where: { status: RefundStatus.REQUESTED } }),
      prisma.order.findMany({
        where: { status: { notIn: [OrderStatus.CANCELLED, OrderStatus.REFUNDED] } },
        select: { grandTotal: true, createdAt: true },
      }),
      prisma.order.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          orderNumber: true,
          billingName: true,
          grandTotal: true,
          status: true,
          paymentStatus: true,
          createdAt: true,
        },
      }),
    ]);

    const totalRevenuePaise = orders.reduce((sum, o) => sum + toPaise(o.grandTotal), 0);

    // Monthly revenue breakdown (last 6 months)
    const monthlyMap = new Map<string, number>();
    orders.forEach((o) => {
      const d = new Date(o.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap.set(key, (monthlyMap.get(key) || 0) + toPaise(o.grandTotal));
    });

    const monthlyRevenue = Array.from(monthlyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, paise]) => ({
        month,
        revenue: Number(fromPaise(paise)),
      }));

    return res.json({
      success: true,
      data: {
        totalRevenue: fromPaise(totalRevenuePaise),
        totalOrders,
        pendingOrders,
        completedOrders,
        totalClients,
        pendingRefunds,
        monthlyRevenue,
        recentTransactions,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function listUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const search = (req.query.search as string) || '';
    const where: Record<string, unknown> = { role: Role.CLIENT };
    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { companyName: { contains: search } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        companyName: true,
        gstin: true,
        isActive: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
}

export async function toggleUserStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user || user.role === Role.ADMIN) {
      throw new AppError('Client user not found.', 404);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive: !user.isActive },
      select: { id: true, fullName: true, email: true, isActive: true },
    });

    return res.json({
      success: true,
      message: `Client account ${updated.isActive ? 'activated' : 'deactivated'}.`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function getReports(_req: Request, res: Response, next: NextFunction) {
  try {
    const [orders, refunds] = await Promise.all([
      prisma.order.findMany({
        include: {
          invoice: { select: { invoiceNumber: true } },
          user: { select: { fullName: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.refund.findMany({
        include: {
          order: { select: { orderNumber: true } },
          user: { select: { fullName: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return res.json({
      success: true,
      data: { orders, refunds },
    });
  } catch (err) {
    next(err);
  }
}
