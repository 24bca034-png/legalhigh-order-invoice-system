import { Router } from 'express';
import { Role } from '@prisma/client';
import * as refundController from '../controllers/refund.controller';
import { authenticate, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createRefundSchema, processRefundSchema } from '../validators/refund.validator';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  requireRole(Role.CLIENT),
  validate(createRefundSchema),
  refundController.createRefundRequest
);
router.get('/', refundController.listRefunds);
router.patch(
  '/:id',
  requireRole(Role.ADMIN),
  validate(processRefundSchema),
  refundController.processRefund
);

export default router;
