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

export default router;
