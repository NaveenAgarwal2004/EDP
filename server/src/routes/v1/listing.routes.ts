import { Router } from 'express';
import {
  createListingHandler,
  getListingsHandler,
  getMyListingsHandler,
  getListingByIdHandler,
  updateListingHandler,
  deleteListingHandler,
  markStatusHandler,
  renewListingHandler,
  contactSellerHandler,
} from '../../controllers/listing.controller';
import { createReportHandler } from '../../controllers/admin.controller';
import { requireAuth, optionalAuth } from '../../middleware/auth.middleware';
import { requireEmailVerified } from '../../middleware/emailVerified.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import {
  createListingSchema,
  updateListingSchema,
  updateStatusSchema,
} from '../../schemas/listing.schema';
import { createReportSchema } from '../../schemas/report.schema';

const router = Router();

// Public / Gated listings
router.get('/', optionalAuth, asyncHandler(getListingsHandler));
router.get('/mine', requireAuth, asyncHandler(getMyListingsHandler));
router.get('/:id', optionalAuth, asyncHandler(getListingByIdHandler));

// Protected & Verified listing operations
router.post(
  '/',
  requireAuth,
  requireEmailVerified,
  validate(createListingSchema),
  asyncHandler(createListingHandler)
);

router.put('/:id', requireAuth, validate(updateListingSchema), asyncHandler(updateListingHandler));
router.delete('/:id', requireAuth, asyncHandler(deleteListingHandler));
router.patch(
  '/:id/status',
  requireAuth,
  validate(updateStatusSchema),
  asyncHandler(markStatusHandler)
);
router.patch('/:id/renew', requireAuth, asyncHandler(renewListingHandler));
router.patch(
  '/:id/contact',
  requireAuth,
  requireEmailVerified,
  asyncHandler(contactSellerHandler)
);
router.post(
  '/:id/report',
  requireAuth,
  validate(createReportSchema),
  asyncHandler(createReportHandler)
);

export default router;
