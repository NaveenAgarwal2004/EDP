import mongoose from 'mongoose';
import cron from 'node-cron';
import Listing from '../models/Listing.model';
import DemandPost from '../models/DemandPost.model';
import RentalTransaction from '../models/RentalTransaction.model';
import { sendExpiryReminder, sendRentalReminderEmail } from '../services/email.service';
import { env } from '../config/env';

export interface ExpiryJobReport {
  expiredListings: number;
  remindersSent: number;
  expiredDemands: number;
  overdueRentals: number;
  rentalRemindersSent: number;
}

/**
 * Execute the listing & demand expiry job.
 * Separated into an exportable function so it can be called manually in tests or via cron.
 */
export const runListingExpiryJob = async (): Promise<ExpiryJobReport> => {
  console.info('🕒 [Cron] Starting listing, demand, and rental maintenance check...');
  const now = new Date();

  let expiredListings = 0;
  let remindersSent = 0;
  let expiredDemands = 0;
  let overdueRentals = 0;
  let rentalRemindersSent = 0;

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

    // 3. Send one-time renewal reminders for active listings expiring within 15 days
    const fifteenDaysFromNow = new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000);

    const expiringListings = await Listing.find({
      status: 'active',
      isDeleted: false,
      expiryReminderSentAt: null,
      expiresAt: {
        $gt: now,
        $lte: fifteenDaysFromNow,
      },
    }).populate('lister', 'name email');

    const remindedIds: mongoose.Types.ObjectId[] = [];
    for (const listing of expiringListings) {
      const lister = listing.lister as unknown as { name?: string; email?: string };
      if (lister?.email) {
        const daysLeft = Math.ceil(
          (listing.expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );
        sendExpiryReminder(
          lister.email,
          lister.name || 'Student',
          listing.title,
          daysLeft,
          listing._id.toString()
        );
        remindedIds.push(listing._id);
        remindersSent += 1;
      }
    }

    if (remindedIds.length > 0) {
      await Listing.updateMany(
        { _id: { $in: remindedIds } },
        { $set: { expiryReminderSentAt: now } }
      );
    }

    // 4. Flag active rentals past due date as overdue + send one-time reminders
    const overdueResult = await RentalTransaction.updateMany(
      { status: 'active', endDate: { $lt: now } },
      { $set: { status: 'overdue' } }
    );
    overdueRentals = overdueResult.modifiedCount;

    const twoDaysFromNow = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
    const dueRentals = await RentalTransaction.find({
      status: { $in: ['active', 'overdue'] },
      $or: [
        { status: 'active', dueReminderSentAt: null, endDate: { $gt: now, $lte: twoDaysFromNow } },
        { status: 'overdue', overdueReminderSentAt: null },
      ],
    })
      .populate('listing', 'title')
      .populate('borrower', 'name email');

    const dueRemindedIds: mongoose.Types.ObjectId[] = [];
    const overdueRemindedIds: mongoose.Types.ObjectId[] = [];
    for (const rental of dueRentals) {
      const borrower = rental.borrower as unknown as { name?: string; email?: string };
      const listing = rental.listing as unknown as { title?: string };
      if (borrower?.email && listing?.title) {
        const isOverdue = rental.status === 'overdue';
        sendRentalReminderEmail(
          borrower.email,
          borrower.name || 'Student',
          listing.title,
          rental.endDate,
          isOverdue
        );
        if (isOverdue) {
          overdueRemindedIds.push(rental._id);
        } else {
          dueRemindedIds.push(rental._id);
        }
        rentalRemindersSent += 1;
      }
    }

    if (dueRemindedIds.length > 0) {
      await RentalTransaction.updateMany(
        { _id: { $in: dueRemindedIds } },
        { $set: { dueReminderSentAt: now } }
      );
    }
    if (overdueRemindedIds.length > 0) {
      await RentalTransaction.updateMany(
        { _id: { $in: overdueRemindedIds } },
        { $set: { overdueReminderSentAt: now } }
      );
    }

    console.info(
      `✅ [Cron] Maintenance completed: ${expiredListings} listings expired, ${expiredDemands} demands expired, ${overdueRentals} overdue rentals flagged, ${remindersSent + rentalRemindersSent} reminders sent.`
    );
  } catch (error) {
    console.error('❌ [Cron] Error during listing expiry job:', error);
  }

  return { expiredListings, remindersSent, expiredDemands, overdueRentals, rentalRemindersSent };
};

/**
 * Initialize cron schedule: Daily at 06:00 AM IST.
 */
export const initListingExpiryCron = (): void => {
  if (env.NODE_ENV !== 'production' && env.ENABLE_CRON !== 'true') {
    console.info('ℹ️  [Cron] Cron jobs disabled in development (set ENABLE_CRON=true to enable)');
    return;
  }

  cron.schedule(
    '0 6 * * *',
    async () => {
      await runListingExpiryJob();
    },
    { timezone: 'Asia/Kolkata' }
  );

  console.info('⏰ [Cron] Listing expiry cron scheduled: Daily at 06:00 AM IST');
};
