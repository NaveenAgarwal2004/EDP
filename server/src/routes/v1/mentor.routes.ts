import { Router } from 'express';
import {
  listMentorsHandler,
  getMyMentorProfileHandler,
  applyMentorHandler,
  updateMentorProfileHandler,
  getMentorByIdHandler,
  getMentorAvailabilityHandler,
  addAvailabilityHandler,
  deleteAvailabilityHandler,
} from '../../controllers/mentorship.controller';
import { requireAuth, optionalAuth } from '../../middleware/auth.middleware';
import { requireEmailVerified } from '../../middleware/emailVerified.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  createAvailabilitySchema,
  createMentorProfileSchema,
  updateMentorProfileSchema,
} from '../../schemas/mentorship.schema';

const router = Router();

// Static routes BEFORE /:id
router.get('/me/profile', requireAuth, asyncHandler(getMyMentorProfileHandler));
router.post(
  '/profile',
  requireAuth,
  requireEmailVerified,
  validate(createMentorProfileSchema),
  asyncHandler(applyMentorHandler)
);
router.patch(
  '/profile',
  requireAuth,
  requireEmailVerified,
  validate(updateMentorProfileSchema),
  asyncHandler(updateMentorProfileHandler)
);
router.post(
  '/availability',
  requireAuth,
  requireEmailVerified,
  validate(createAvailabilitySchema),
  asyncHandler(addAvailabilityHandler)
);
router.delete(
  '/availability/:slotId',
  requireAuth,
  asyncHandler(deleteAvailabilityHandler)
);

// Public / Campus-scoped discovery
router.get('/', optionalAuth, asyncHandler(listMentorsHandler));
router.get('/:id/availability', optionalAuth, asyncHandler(getMentorAvailabilityHandler));
router.get('/:id', optionalAuth, asyncHandler(getMentorByIdHandler));

export default router;

