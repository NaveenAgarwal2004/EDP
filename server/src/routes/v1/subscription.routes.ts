import { Router } from 'express';
import {
  getPlansHandler,
  getMyMembershipHandler,
} from '../../controllers/subscription.controller';
import { requireAuth, optionalAuth } from '../../middleware/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.get('/plans', optionalAuth, asyncHandler(getPlansHandler));
router.get('/me', requireAuth, asyncHandler(getMyMembershipHandler));

export default router;

