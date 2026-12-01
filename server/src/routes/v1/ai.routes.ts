import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { aiLimiter } from '../../middleware/rateLimiter';
import {
  listingAssistSchema,
  mentorAssistSchema,
  searchAssistSchema,
} from '../../schemas/ai.schema';
import {
  assistListingController,
  assistMentorMatchController,
  assistSearchController,
} from '../../controllers/ai.controller';

const router = Router();

// Assistive endpoints ONLY — no moderation, dispute, trust, or payment automation
router.post('/listing-assist', requireAuth, aiLimiter, validate(listingAssistSchema), assistListingController);
router.post('/search-assist', aiLimiter, validate(searchAssistSchema), assistSearchController);
router.post('/mentor-assist', requireAuth, aiLimiter, validate(mentorAssistSchema), assistMentorMatchController);

export default router;
