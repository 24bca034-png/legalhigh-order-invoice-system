import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { calculateLineTax, fromPaise } from '../utils/money';

async function buildCartResponse(userId: number) {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { service: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  });

  if (!cart) {
    return {
      id: null,
      items: [],
      subtotal: '0.00',
      gstTotal: '0.00',
      grandTotal: '0.00',
    };
  }

  let subtotalPaise = 0;
  let gstPaise = 0;

  const items = cart.items.map((item) => {
    const tax = calculateLineTax({
      unitPrice: item.service.price,
      quantity: item.quantity,
      gstRate: item.service.gstRate,
      isInterState: false,
    });
    subtotalPaise += tax.taxablePaise;
    gstPaise += tax.gstPaise;

    return {
      id: item.id,
      serviceId: item.serviceId,
      quantity: item.quantity,
      service: item.service,
      lineTaxable: tax.taxableAmt,
      lineGst: tax.gstAmt,
      lineTotal: tax.totalAmt,
    };
  });

  return {
    id: cart.id,
    items,
    subtotal: fromPaise(subtotalPaise),
    gstTotal: fromPaise(gstPaise),
    grandTotal: fromPaise(subtotalPaise + gstPaise),
  };
}

export async function getCart(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await buildCartResponse(req.user!.userId);
    return res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function addCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    const { serviceId, quantity } = req.body;

    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service || !service.isActive) {
      throw new AppError('Service is not available.', 404);
    }

    const cart = await prisma.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });

    const existingItem = await prisma.cartItem.findUnique({
      where: { cartId_serviceId: { cartId: cart.id, serviceId } },
    });

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: { cartId: cart.id, serviceId, quantity },
      });
    }

    const data = await buildCartResponse(userId);
    return res.status(201).json({
      success: true,
      message: 'Service added to cart.',
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    const itemId = Number(req.params.id);
    const { quantity } = req.body;

    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });

    if (!item || item.cart.userId !== userId) {
      throw new AppError('Cart item not found.', 404);
    }

    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });

    const data = await buildCartResponse(userId);
    return res.json({
      success: true,
      message: 'Cart updated.',
      data,
    });
  } catch (err) {
    next(err);
  }
}

export async function removeCartItem(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    const itemId = Number(req.params.id);

    const item = await prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { cart: true },
    });

    if (!item || item.cart.userId !== userId) {
      throw new AppError('Cart item not found.', 404);
    }

    await prisma.cartItem.delete({ where: { id: itemId } });

    const data = await buildCartResponse(userId);
    return res.json({
      success: true,
      message: 'Item removed from cart.',
      data,
    });
  } catch (err) {
    next(err);
  }
}
