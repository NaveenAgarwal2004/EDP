import { Router } from 'express';
import {
  getDemandsHandler,
  getMyDemandsHandler,
  createDemandHandler,
  fulfillDemandHandler,
  deleteDemandHandler,
  getDemandMatchesHandler,
} from '../../controllers/demand.controller';
import { requireAuth, optionalAuth } from '../../middleware/auth.middleware';
import { requireEmailVerified } from '../../middleware/emailVerified.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { createDemandSchema } from '../../schemas/demand.schema';

const router = Router();

// Public / Gated demand feed
router.get('/', optionalAuth, asyncHandler(getDemandsHandler));
router.get('/mine', requireAuth, asyncHandler(getMyDemandsHandler));
router.get('/:id/matches', optionalAuth, asyncHandler(getDemandMatchesHandler));

// Protected & Verified creation
router.post(
  '/',
  requireAuth,
  requireEmailVerified,
  validate(createDemandSchema),
  asyncHandler(createDemandHandler)
);

// Protected actions
router.patch('/:id/fulfill', requireAuth, asyncHandler(fulfillDemandHandler));
router.delete('/:id', requireAuth, asyncHandler(deleteDemandHandler));

export default router;
