import { Router } from 'express';
import {
  requestSessionHandler,
  getMySessionsHandler,
  getSessionByIdHandler,
  updateSessionStatusHandler,
  submitMentorReviewHandler,
} from '../../controllers/mentorship.controller';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireEmailVerified } from '../../middleware/emailVerified.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  createMentorReviewSchema,
  createSessionSchema,
  updateSessionStatusSchema,
} from '../../schemas/mentorship.schema';

const router = Router();

router.use(requireAuth);

router.get('/mine', asyncHandler(getMySessionsHandler));
router.post(
  '/',
  requireEmailVerified,
  validate(createSessionSchema),
  asyncHandler(requestSessionHandler)
);
router.get('/:id', asyncHandler(getSessionByIdHandler));
router.patch(
  '/:id/status',
  requireEmailVerified,
  validate(updateSessionStatusSchema),
  asyncHandler(updateSessionStatusHandler)
);
router.post(
  '/:id/review',
  requireEmailVerified,
  validate(createMentorReviewSchema),
  asyncHandler(submitMentorReviewHandler)
);

export default router;

