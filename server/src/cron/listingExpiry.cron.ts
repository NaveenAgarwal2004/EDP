import cron from 'node-cron';
import Listing from '../models/Listing.model';
import DemandPost from '../models/DemandPost.model';
import { sendExpiryReminder } from '../services/email.service';
import { env } from '../config/env';

export interface ExpiryJobReport {
  expiredListings: number;
  remindersSent: number;
  expiredDemands: number;
}

/**
 * Execute the listing & demand expiry job.
 * Separated into an exportable function so it can be called manually in tests or via cron.
 */
export const runListingExpiryJob = async (): Promise<ExpiryJobReport> => {
  console.info('🕒 [Cron] Starting listing & demand expiry maintenance check...');
  const now = new Date();

  let expiredListings = 0;
  let remindersSent = 0;
  let expiredDemands = 0;

  try {
    // 1. Expire overdue active listings
    const expireListingsResult = await Listing.updateMany(
      {
        status: 'active',
        isDeleted: false,
        expiresAt: { $lte: now },
      },
      {
        $set: { status: 'expired' },
      }
    );
    expiredListings = expireListingsResult.modifiedCount;

    // 2. Expire overdue demand posts
    const expireDemandsResult = await DemandPost.updateMany(
      {
        status: 'open',
        isDeleted: false,
        expiresAt: { $lte: now },
      },
      {
        $set: { status: 'expired' },
      }
    );
    expiredDemands = expireDemandsResult.modifiedCount;

    // 3. Send renewal reminders for listings expiring in the next 15 days (14 to 15 day window)
    const fifteenDaysFromNow = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);
    const fourteenDaysFromNow = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

    const expiringListings = await Listing.find({
      status: 'active',
      isDeleted: false,
      expiresAt: {
        $gte: fourteenDaysFromNow,
        $lte: fifteenDaysFromNow,
      },
    }).populate('lister', 'name email');

    for (const listing of expiringListings) {
      const lister = (listing.lister as unknown) as { name: string; email: string };
      if (lister?.email) {
        const daysLeft = Math.ceil(
          (listing.expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );
        sendExpiryReminder(
          lister.email,
          lister.name,
          listing.title,
          daysLeft,
          listing._id.toString()
        );
        remindersSent += 1;
      }
    }

    console.info(
      `✅ [Cron] Expiry job completed: ${expiredListings} listings expired, ${expiredDemands} demands expired, ${remindersSent} reminders sent.`
    );
  } catch (error) {
    console.error('❌ [Cron] Error during listing expiry job:', error);
  }

  return { expiredListings, remindersSent, expiredDemands };
};

/**
 * Initialize cron schedule: Daily at 06:00 AM IST (00:30 UTC).
 */
export const initListingExpiryCron = (): void => {
  if (env.NODE_ENV !== 'production' && env.ENABLE_CRON !== 'true') {
    console.info('ℹ️  [Cron] Cron jobs disabled in development (set ENABLE_CRON=true to enable)');
    return;
  }

  // 00:30 UTC = 06:00 AM IST
  cron.schedule('30 0 * * *', async () => {
    await runListingExpiryJob();
  });

  console.info('⏰ [Cron] Listing expiry cron scheduled: Daily at 06:00 AM IST');
};
