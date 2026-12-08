import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { generateInvoicePdf } from '../services/pdf.service';

export async function listInvoices(req: Request, res: Response, next: NextFunction) {
  try {
    const isAdmin = req.user!.role === Role.ADMIN;
    const search = (req.query.search as string) || '';

    const where: Record<string, unknown> = {};
    if (!isAdmin) {
      where.order = { userId: req.user!.userId };
    }
    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search } },
        { customerName: { contains: search } },
      ];
    }

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        order: { select: { id: true, orderNumber: true, status: true, userId: true } },
      },
      orderBy: { invoiceDate: 'desc' },
    });

    return res.json({ success: true, data: invoices });
  } catch (err) {
    next(err);
  }
}

export async function getInvoiceById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        items: true,
        order: { select: { id: true, orderNumber: true, status: true, userId: true } },
      },
    });

    if (!invoice) {
      throw new AppError('Invoice not found.', 404);
    }

    if (req.user!.role !== Role.ADMIN && invoice.order.userId !== req.user!.userId) {
      throw new AppError('Access denied.', 403);
    }

    return res.json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
}

export async function downloadInvoicePdf(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        items: true,
        order: { select: { userId: true } },
      },
    });

    if (!invoice) {
      throw new AppError('Invoice not found.', 404);
    }

    if (req.user!.role !== Role.ADMIN && invoice.order.userId !== req.user!.userId) {
      throw new AppError('Access denied.', 403);
    }

    const pdfBuffer = await generateInvoicePdf(invoice);
    const safeFilename = invoice.invoiceNumber.replace(/\//g, '-');

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Invoice-${safeFilename}.pdf"`);
    return res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
}
