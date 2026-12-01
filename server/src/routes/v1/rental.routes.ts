import { Router } from 'express';
import {
  createRentalHandler,
  getMyRentalsHandler,
  getRentalByIdHandler,
  updateRentalStatusHandler,
} from '../../controllers/rental.controller';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireEmailVerified } from '../../middleware/emailVerified.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { createRentalSchema, updateRentalStatusSchema } from '../../schemas/rental.schema';

const router = Router();

router.use(requireAuth);

router.post(
  '/',
  requireEmailVerified,
  validate(createRentalSchema),
  asyncHandler(createRentalHandler)
);
router.get('/mine', asyncHandler(getMyRentalsHandler));
router.get('/:id', asyncHandler(getRentalByIdHandler));
router.patch(
  '/:id/status',
  requireEmailVerified,
  validate(updateRentalStatusSchema),
  asyncHandler(updateRentalStatusHandler)
);

export default router;

