import { Router } from 'express';
import { Role } from '@prisma/client';
import * as orderController from '../controllers/order.controller';
import { authenticate, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createOrderSchema, updateOrderStatusSchema } from '../validators/order.validator';

const router = Router();

router.use(authenticate);

router.post('/', requireRole(Role.CLIENT), validate(createOrderSchema), orderController.createOrder);
router.get('/', orderController.listOrders);
router.get('/:id', orderController.getOrderById);
router.patch(
  '/:id/status',
  requireRole(Role.ADMIN),
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

export default router;
