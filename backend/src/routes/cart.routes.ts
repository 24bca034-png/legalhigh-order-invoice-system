import { Router } from 'express';
import { Role } from '@prisma/client';
import * as cartController from '../controllers/cart.controller';
import { authenticate, requireRole } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { addCartItemSchema, updateCartItemSchema } from '../validators/cart.validator';

const router = Router();

router.use(authenticate, requireRole(Role.CLIENT));

router.get('/', cartController.getCart);
router.post('/items', validate(addCartItemSchema), cartController.addCartItem);
router.put('/items/:id', validate(updateCartItemSchema), cartController.updateCartItem);
router.delete('/items/:id', cartController.removeCartItem);

export default router;
