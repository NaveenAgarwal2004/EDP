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
  getResourcesAdminHandler,
  reviewResourceAdminHandler,
  getResourceReportsAdminHandler,
  resolveResourceReportAdminHandler,
  getGuidesAdminHandler,
  reviewGuideAdminHandler,
  getGuideCorrectionsAdminHandler,
  resolveGuideCorrectionAdminHandler,
  getAdminAnalyticsHandler,
  getAuditLogsAdminHandler,
} from '../../controllers/admin.controller';
import {
  getAdminSubscriptionsHandler,
  grantPilotMembershipHandler,
  revokeMembershipHandler,
} from '../../controllers/subscription.controller';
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
import {
  adminReviewResourceSchema,
  adminResolveResourceReportSchema,
} from '../../schemas/resource.schema';
import {
  adminReviewGuideSchema,
  adminResolveGuideCorrectionSchema,
} from '../../schemas/campusGuide.schema';
import {
  grantPilotMembershipSchema,
  revokeMembershipSchema,
} from '../../schemas/subscription.schema';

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

// Academic Resources & Copyright Takedowns
router.get('/resources', asyncHandler(getResourcesAdminHandler));
router.patch(
  '/resources/:id/review',
  validate(adminReviewResourceSchema),
  asyncHandler(reviewResourceAdminHandler)
);
router.get('/resource-reports', asyncHandler(getResourceReportsAdminHandler));
router.patch(
  '/resource-reports/:id/resolve',
  validate(adminResolveResourceReportSchema),
  asyncHandler(resolveResourceReportAdminHandler)
);

// Campus Guide Moderation & Corrections
router.get('/campus-guide', asyncHandler(getGuidesAdminHandler));
router.patch(
  '/campus-guide/:id/review',
  validate(adminReviewGuideSchema),
  asyncHandler(reviewGuideAdminHandler)
);
router.get('/campus-guide/corrections', asyncHandler(getGuideCorrectionsAdminHandler));
router.patch(
  '/campus-guide/corrections/:feedbackId/resolve',
  validate(adminResolveGuideCorrectionSchema),
  asyncHandler(resolveGuideCorrectionAdminHandler)
);

// Campus Plus Pilot Grants & Audit
router.get('/subscriptions', asyncHandler(getAdminSubscriptionsHandler));
router.post(
  '/subscriptions/grant',
  validate(grantPilotMembershipSchema),
  asyncHandler(grantPilotMembershipHandler)
);
router.patch(
  '/subscriptions/:membershipId/revoke',
  validate(revokeMembershipSchema),
  asyncHandler(revokeMembershipHandler)
);

// Campus Analytics & Unified Admin Audit Logs
router.get('/analytics', asyncHandler(getAdminAnalyticsHandler));
router.get('/audit-logs', asyncHandler(getAuditLogsAdminHandler));

export default router;
