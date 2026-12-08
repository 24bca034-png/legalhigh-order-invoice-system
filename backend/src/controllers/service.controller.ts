import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';

export async function listServices(req: Request, res: Response, next: NextFunction) {
  try {
    const search = (req.query.search as string) || '';
    const category = (req.query.category as string) || '';
    const includeInactive = req.query.includeInactive === 'true';

    const where: Record<string, unknown> = {};
    if (!includeInactive) {
      where.isActive = true;
    }
    if (category && category !== 'ALL') {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { category: { contains: search } },
      ];
    }

    const services = await prisma.service.findMany({
      where,
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
    });

    return res.json({ success: true, data: services });
  } catch (err) {
    next(err);
  }
}

export async function getServiceById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const service = await prisma.service.findUnique({ where: { id } });
    if (!service) {
      throw new AppError('Legal service not found.', 404);
    }
    return res.json({ success: true, data: service });
  } catch (err) {
    next(err);
  }
}

export async function createService(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, category, description, price, gstRate, sacCode, isActive } = req.body;

    const existing = await prisma.service.findUnique({ where: { name } });
    if (existing) {
      throw new AppError('A service with this name already exists.', 409);
    }

    const service = await prisma.service.create({
      data: {
        name,
        category,
        description,
        price,
        gstRate,
        sacCode: sacCode || '998211',
        isActive: isActive ?? true,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Service created successfully.',
      data: service,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateService(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Service not found.', 404);
    }

    const service = await prisma.service.update({
      where: { id },
      data: req.body,
    });

    return res.json({
      success: true,
      message: 'Service updated successfully.',
      data: service,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteService(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Service not found.', 404);
    }

    await prisma.service.delete({ where: { id } });
    return res.json({
      success: true,
      message: 'Service deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
}
