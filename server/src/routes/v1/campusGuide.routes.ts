import { Router } from 'express';
import {
  listGuidesHandler,
  submitGuideHandler,
  getMyGuidesHandler,
  getSavedGuidesHandler,
  getGuideByIdHandler,
  toggleGuideBookmarkHandler,
  submitGuideFeedbackHandler,
} from '../../controllers/campusGuide.controller';
import { requireAuth, optionalAuth } from '../../middleware/auth.middleware';
import { requireEmailVerified } from '../../middleware/emailVerified.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  createCampusGuideSchema,
  createGuideFeedbackSchema,
} from '../../schemas/campusGuide.schema';

const router = Router();

// Static routes BEFORE /:id
router.get('/mine', requireAuth, asyncHandler(getMyGuidesHandler));
router.get('/saved', requireAuth, asyncHandler(getSavedGuidesHandler));

// Browse & submit
router.get('/', optionalAuth, asyncHandler(listGuidesHandler));
router.post(
  '/',
  requireAuth,
  requireEmailVerified,
  validate(createCampusGuideSchema),
  asyncHandler(submitGuideHandler)
);

router.get('/:id', optionalAuth, asyncHandler(getGuideByIdHandler));
router.post('/:id/bookmark', requireAuth, asyncHandler(toggleGuideBookmarkHandler));
router.post(
  '/:id/feedback',
  requireAuth,
  requireEmailVerified,
  validate(createGuideFeedbackSchema),
  asyncHandler(submitGuideFeedbackHandler)
);

export default router;

