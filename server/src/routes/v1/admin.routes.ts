import { Router } from 'express';
import {
  getUsersAdminHandler,
  toggleUserActiveHandler,
  toggleUserVerifiedHandler,
  getListingsAdminHandler,
  deleteListingAdminHandler,
  getDemandsAdminHandler,
  getReportsHandler,
  resolveReportHandler,
  getRentalsAdminHandler,
  resolveRentalDisputeHandler,
  getMentorsAdminHandler,
  reviewMentorAdminHandler,
  getSessionsAdminHandler,
  resolveSessionAdminHandler,
} from '../../controllers/admin.controller';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireAdmin } from '../../middleware/admin.middleware';
import { validate } from '../../middleware/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { resolveReportSchema } from '../../schemas/report.schema';
import { resolveRentalDisputeSchema } from '../../schemas/rental.schema';
import {
  adminReviewMentorSchema,
  adminResolveSessionSchema,
} from '../../schemas/mentorship.schema';

const router = Router();

// Enforce both Authentication and Admin role on all admin routes
router.use(requireAuth, requireAdmin);

// User Management
router.get('/users', asyncHandler(getUsersAdminHandler));
router.patch('/users/:id/toggle', asyncHandler(toggleUserActiveHandler));
router.patch('/users/:id/verify', asyncHandler(toggleUserVerifiedHandler));

// Listings Moderation
router.get('/listings', asyncHandler(getListingsAdminHandler));
router.delete('/listings/:id', asyncHandler(deleteListingAdminHandler));

// Demands Moderation
router.get('/demands', asyncHandler(getDemandsAdminHandler));

// Reports Management
router.get('/reports', asyncHandler(getReportsHandler));
router.patch('/reports/:id/resolve', validate(resolveReportSchema), asyncHandler(resolveReportHandler));

// Rental Disputes Moderation
router.get('/rentals', asyncHandler(getRentalsAdminHandler));
router.patch(
  '/rentals/:id/resolve',
  validate(resolveRentalDisputeSchema),
  asyncHandler(resolveRentalDisputeHandler)
);

// Mentors & Sessions Moderation
router.get('/mentors', asyncHandler(getMentorsAdminHandler));
router.patch(
  '/mentors/:id/review',
  validate(adminReviewMentorSchema),
  asyncHandler(reviewMentorAdminHandler)
);
router.get('/sessions', asyncHandler(getSessionsAdminHandler));
router.patch(
  '/sessions/:id/resolve',
  validate(adminResolveSessionSchema),
  asyncHandler(resolveSessionAdminHandler)
);

export default router;
