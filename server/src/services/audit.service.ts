import mongoose from 'mongoose';
import AdminAuditLog from '../models/AdminAuditLog.model';
import User from '../models/User.model';
import Listing from '../models/Listing.model';
import DemandPost from '../models/DemandPost.model';
import Report from '../models/Report.model';
import RentalTransaction from '../models/RentalTransaction.model';
import ExchangeConfirmation from '../models/ExchangeConfirmation.model';
import MentorProfile from '../models/MentorProfile.model';
import MentorshipSession from '../models/MentorshipSession.model';
import AcademicResource from '../models/AcademicResource.model';
import ResourceReport from '../models/ResourceReport.model';
import CampusGuideArticle from '../models/CampusGuideArticle.model';
import UserMembership from '../models/UserMembership.model';

export interface RecordAdminAuditInput {
  actorId?: string;
  campus: string;
  action: string;
  targetModel: string;
  targetId: mongoose.Types.ObjectId | string;
  reason?: string;
  details?: Record<string, unknown>;
}

export const recordAdminAudit = async (input: RecordAdminAuditInput): Promise<void> => {
  if (!input.actorId || !mongoose.Types.ObjectId.isValid(input.actorId)) {
    return;
  }
  try {
    await AdminAuditLog.create({
      actor: new mongoose.Types.ObjectId(input.actorId),
      campus: input.campus,
      action: input.action,
      targetModel: input.targetModel,
      targetId: new mongoose.Types.ObjectId(String(input.targetId)),
      reason: (input.reason || '').slice(0, 400),
      details: input.details || {},
    });
  } catch {
    // Non-blocking audit persistence safeguard
  }
};

export const getAuditLogsAdmin = async (options: {
  campus?: string;
  action?: string;
  page?: number;
  limit?: number;
}) => {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 25));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (options.campus) filter.campus = options.campus;
  if (options.action) filter.action = options.action;

  const [items, total] = await Promise.all([
    AdminAuditLog.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('actor', 'name email campus')
      .lean(),
    AdminAuditLog.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
};

export const getAdminAnalytics = async (campus?: string) => {
  const campusFilter = campus ? { campus } : {};
  const listingFilter = { ...campusFilter, isDeleted: false };
  const userFilter = { ...campusFilter, isDeleted: false };
  const demandFilter = { ...campusFilter, isDeleted: false };

  const [
    totalUsers,
    activeListings,
    donatedListings,
    openDemands,
    confirmedExchanges,
    totalRentals,
    disputedRentals,
    pendingReports,
    approvedMentors,
    pendingMentors,
    totalSessions,
    approvedResources,
    pendingResources,
    pendingResourceReports,
    approvedGuides,
    pendingGuides,
    activePlusMemberships,
    savingsAgg,
  ] = await Promise.all([
    User.countDocuments(userFilter),
    Listing.countDocuments({ ...listingFilter, status: 'active' }),
    Listing.countDocuments({ ...listingFilter, type: 'donate' }),
    DemandPost.countDocuments({ ...demandFilter, status: 'open' }),
    ExchangeConfirmation.countDocuments({ ...campusFilter, status: 'confirmed' }),
    RentalTransaction.countDocuments(campusFilter),
    RentalTransaction.countDocuments({ ...campusFilter, status: 'disputed' }),
    Report.countDocuments({ status: 'pending' }),
    MentorProfile.countDocuments({ ...campusFilter, status: 'approved' }),
    MentorProfile.countDocuments({ ...campusFilter, status: 'pending' }),
    MentorshipSession.countDocuments(campusFilter),
    AcademicResource.countDocuments({ ...campusFilter, status: 'approved' }),
    AcademicResource.countDocuments({ ...campusFilter, status: 'pending' }),
    ResourceReport.countDocuments({ ...campusFilter, status: 'pending' }),
    CampusGuideArticle.countDocuments({ ...campusFilter, status: 'approved' }),
    CampusGuideArticle.countDocuments({ ...campusFilter, status: 'pending' }),
    UserMembership.countDocuments({
      ...campusFilter,
      status: 'active',
      expiresAt: { $gt: new Date() },
    }),
    ExchangeConfirmation.aggregate<{ totalSavings: number }>([
      { $match: { ...campusFilter, status: 'confirmed' } },
      { $group: { _id: null, totalSavings: { $sum: '$verifiedSavings' } } },
    ]),
  ]);

  return {
    scope: campus || 'All Campuses',
    metrics: {
      totalUsers,
      activeListings,
      donatedListings,
      openDemands,
      confirmedExchanges,
      verifiedStudentSavingsInr: savingsAgg[0]?.totalSavings || 0,
      totalRentals,
      disputedRentals,
      pendingListingReports: pendingReports,
      approvedMentors,
      pendingMentors,
      totalSessions,
      approvedResources,
      pendingResources,
      pendingResourceReports,
      approvedGuides,
      pendingGuides,
      activePlusMemberships,
      totalModerationQueue:
        disputedRentals +
        pendingReports +
        pendingMentors +
        pendingResources +
        pendingResourceReports +
        pendingGuides,
    },
  };
};

