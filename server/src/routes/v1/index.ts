import { Router } from 'express';
import authRoutes from './auth.routes';
import listingRoutes from './listing.routes';
import demandRoutes from './demand.routes';
import searchRoutes from './search.routes';
import isbnRoutes from './isbn.routes';
import uploadRoutes from './upload.routes';
import adminRoutes from './admin.routes';
import statsRoutes from './stats.routes';
import rentalRoutes from './rental.routes';
import mentorRoutes from './mentor.routes';
import sessionRoutes from './session.routes';
import resourceRoutes from './resource.routes';
import campusGuideRoutes from './campusGuide.routes';
import subscriptionRoutes from './subscription.routes';
import aiRoutes from './ai.routes';
import notificationRoutes from './notification.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/listings', listingRoutes);
router.use('/demands', demandRoutes);
router.use('/search', searchRoutes);
router.use('/isbn', isbnRoutes);
router.use('/upload', uploadRoutes);
router.use('/admin', adminRoutes);
router.use('/stats', statsRoutes);
router.use('/rentals', rentalRoutes);
router.use('/mentors', mentorRoutes);
router.use('/sessions', sessionRoutes);
router.use('/resources', resourceRoutes);
router.use('/campus-guide', campusGuideRoutes);
router.use('/subscriptions', subscriptionRoutes);
router.use('/ai', aiRoutes);
router.use('/notifications', notificationRoutes);

export default router;
