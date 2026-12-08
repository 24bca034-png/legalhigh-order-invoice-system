import { Router } from 'express';
import { Role } from '@prisma/client';
import * as serviceController from '../controllers/service.controller';
import { authenticate, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createServiceSchema, updateServiceSchema } from '../validators/service.validator';

const router = Router();

router.get('/', serviceController.listServices);
router.get('/:id', serviceController.getServiceById);
router.post(
  '/',
  authenticate,
  requireRole(Role.ADMIN),
  validate(createServiceSchema),
  serviceController.createService
);
router.put(
  '/:id',
  authenticate,
  requireRole(Role.ADMIN),
  validate(updateServiceSchema),
  serviceController.updateService
);
router.delete('/:id', authenticate, requireRole(Role.ADMIN), serviceController.deleteService);

export default router;
