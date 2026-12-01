import mongoose from 'mongoose';
import User from '../models/User.model';
import MentorProfile, { type IMentorProfile } from '../models/MentorProfile.model';
import MentorAvailability, { type IMentorAvailability } from '../models/MentorAvailability.model';
import MentorshipSession, { type IMentorshipSession } from '../models/MentorshipSession.model';
import MentorReview, { type IMentorReview } from '../models/MentorReview.model';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';
import { sendMentorshipNotificationEmail } from './email.service';
import { safeNotify } from './notification.service';
import { recordAdminAudit } from './audit.service';
import {
  consumeSessionCreditAtomic,
  refundSessionCreditAtomic,
} from './subscription.service';
import type {
  AdminReviewMentorInput,
  CreateAvailabilityInput,
  CreateMentorProfileInput,
  CreateMentorReviewInput,
  CreateSessionInput,
  UpdateMentorProfileInput,
  UpdateSessionStatusInput,
} from '../schemas/mentorship.schema';

const assertValidId = (id: string, label = 'ID'): void => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} format`);
  }
};

const releaseSlot = async (availabilityId: mongoose.Types.ObjectId): Promise<void> => {
  await MentorAvailability.findByIdAndUpdate(availabilityId, {
    $set: { isBooked: false, bookedBySession: null },
  });
};

export const applyAsMentor = async (
  userId: string,
  campus: string,
  input: CreateMentorProfileInput
): Promise<IMentorProfile> => {
  const existing = await MentorProfile.findOne({ user: userId });
  if (existing) {
    throw new ApiError(409, 'You already have a mentor profile; use profile settings to update it');
  }

  return MentorProfile.create({
    user: new mongoose.Types.ObjectId(userId),
    campus,
    categories: input.categories,
    expertise: input.expertise,
    subjects: input.subjects.map((s) => s.toUpperCase()),
    bio: input.bio,
    experienceSummary: input.experienceSummary,
    sessionDurationMinutes: input.sessionDurationMinutes,
    shareContactOnAccept: input.shareContactOnAccept,
    conductAcceptedAt: new Date(),
    status: 'pending',
    isPaused: false,
    isPilotFree: true,
  });
};

export const updateMyMentorProfile = async (
  userId: string,
  input: UpdateMentorProfileInput
): Promise<IMentorProfile> => {
  const profile = await MentorProfile.findOne({ user: userId });
  if (!profile) {
    throw new ApiError(404, 'Mentor profile not found');
  }
  if (profile.status === 'suspended') {
    throw new ApiError(403, 'Suspended mentor profiles cannot be modified');
  }

  if (input.categories) profile.categories = input.categories;
  if (input.expertise) profile.expertise = input.expertise;
  if (input.subjects) profile.subjects = input.subjects.map((s) => s.toUpperCase());
  if (input.bio !== undefined) profile.bio = input.bio;
  if (input.experienceSummary !== undefined) profile.experienceSummary = input.experienceSummary;
  if (input.sessionDurationMinutes) profile.sessionDurationMinutes = input.sessionDurationMinutes;
  if (input.isPaused !== undefined) profile.isPaused = input.isPaused;
  if (input.shareContactOnAccept !== undefined) {
    profile.shareContactOnAccept = input.shareContactOnAccept;
  }

  // Allow rejected mentors to resubmit cleanly for review
  if (profile.status === 'rejected') {
    profile.status = 'pending';
  }

  await profile.save();
  return profile;
};

export const getMyMentorProfile = async (
  userId: string
): Promise<{ profile: IMentorProfile | null; availability: IMentorAvailability[] }> => {
  const profile = await MentorProfile.findOne({ user: userId }).populate(
    'user',
    'name campus school course semester specialization avatarUrl'
  );
  if (!profile) {
    return { profile: null, availability: [] };
  }

  const availability = await MentorAvailability.find({
    mentorProfile: profile._id,
    isActive: true,
    endTime: { $gt: new Date() },
  }).sort({ startTime: 1 });

  return { profile, availability };
};

export const listApprovedMentors = async (options: {
  campus: string;
  category?: string;
  q?: string;
  page?: number;
  limit?: number;
}): Promise<{
  items: IMentorProfile[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}> => {
  const page = Math.max(1, options.page || 1);
  const limit = Math.min(50, Math.max(1, options.limit || 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {
    campus: options.campus,
    status: 'approved',
    isPaused: false,
  };

  if (options.category) {
    filter.categories = options.category;
  }
  if (options.q && options.q.trim()) {
    const escaped = options.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ expertise: regex }, { subjects: regex }, { bio: regex }];
  }

  const [items, total] = await Promise.all([
    MentorProfile.find(filter)
      .sort({ completedSessions: -1, averageRating: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'name campus school course semester batch specialization avatarUrl'),
    MentorProfile.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(total / limit);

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

export const getMentorById = async (
  mentorProfileId: string,
  viewerCampus?: string,
  viewerId?: string,
  viewerRole?: string
): Promise<{
  mentor: IMentorProfile;
  availability: IMentorAvailability[];
  reviews: IMentorReview[];
}> => {
  assertValidId(mentorProfileId, 'mentor profile ID');

  const mentor = await MentorProfile.findById(mentorProfileId).populate(
    'user',
    'name campus school course semester batch specialization bio avatarUrl'
  );
  if (!mentor) {
    throw new ApiError(404, 'Mentor profile not found');
  }

  const expectedCampus = viewerCampus || env.DEFAULT_CAMPUS_NAME;
  if (viewerRole !== 'admin' && mentor.campus !== expectedCampus) {
    throw new ApiError(403, 'Access denied: mentor belongs to a different campus');
  }

  const isOwner = viewerId && mentor.user._id.toString() === viewerId;
  if (mentor.status !== 'approved' && !isOwner && viewerRole !== 'admin') {
    throw new ApiError(404, 'Mentor profile is not currently available');
  }

  const [availability, reviews] = await Promise.all([
    MentorAvailability.find({
      mentorProfile: mentor._id,
      isActive: true,
      isBooked: false,
      startTime: { $gt: new Date() },
    })
      .sort({ startTime: 1 })
      .limit(20),
    MentorReview.find({ mentorProfile: mentor._id })
      .sort({ createdAt: -1 })
      .limit(15)
      .populate('mentee', 'name campus'),
  ]);

  return { mentor, availability, reviews };
};

export const addAvailabilitySlot = async (
  userId: string,
  input: CreateAvailabilityInput
): Promise<IMentorAvailability> => {
  const profile = await MentorProfile.findOne({ user: userId });
  if (!profile) {
    throw new ApiError(404, 'Apply as a mentor before creating availability slots');
  }
  if (profile.status === 'suspended') {
    throw new ApiError(403, 'Suspended mentor accounts cannot create availability slots');
  }

  const start = new Date(input.startTime);
  const end = new Date(input.endTime);

  const overlapping = await MentorAvailability.findOne({
    mentorProfile: profile._id,
    isActive: true,
    startTime: { $lt: end },
    endTime: { $gt: start },
  }).lean();

  if (overlapping) {
    throw new ApiError(409, 'This time range overlaps with an existing availability slot');
  }

  return MentorAvailability.create({
    mentorProfile: profile._id,
    user: new mongoose.Types.ObjectId(userId),
    campus: profile.campus,
    startTime: start,
    endTime: end,
    isBooked: false,
    isActive: true,
  });
};

export const deleteAvailabilitySlot = async (
  userId: string,
  slotId: string
): Promise<void> => {
  assertValidId(slotId, 'availability slot ID');

  const slot = await MentorAvailability.findById(slotId);
  if (!slot || !slot.isActive) {
    throw new ApiError(404, 'Availability slot not found');
  }
  if (slot.user.toString() !== userId) {
    throw new ApiError(403, 'You can only remove your own availability slots');
  }
  if (slot.isBooked) {
    throw new ApiError(400, 'Cannot remove a slot that already has a session request or booking');
  }

  slot.isActive = false;
  await slot.save();
};

export const getMentorAvailability = async (
  mentorProfileId: string,
  viewerCampus?: string,
  viewerRole?: string
): Promise<IMentorAvailability[]> => {
  assertValidId(mentorProfileId, 'mentor profile ID');

  const profile = await MentorProfile.findById(mentorProfileId).select('campus status').lean();
  if (!profile) {
    throw new ApiError(404, 'Mentor profile not found');
  }

  const expectedCampus = viewerCampus || env.DEFAULT_CAMPUS_NAME;
  if (viewerRole !== 'admin' && profile.campus !== expectedCampus) {
    throw new ApiError(403, 'Access denied: cross-campus availability is hidden');
  }

  return MentorAvailability.find({
    mentorProfile: mentorProfileId,
    isActive: true,
    isBooked: false,
    startTime: { $gt: new Date() },
  }).sort({ startTime: 1 });
};

/**
 * Request a free-pilot mentorship session with atomic single-slot concurrency locking.
 */
export const requestMentorshipSession = async (
  menteeId: string,
  menteeCampus: string,
  input: CreateSessionInput
): Promise<IMentorshipSession> => {
  assertValidId(input.mentorProfileId, 'mentor profile ID');
  assertValidId(input.availabilityId, 'availability slot ID');

  const mentorProfile = await MentorProfile.findById(input.mentorProfileId);
  if (!mentorProfile) {
    throw new ApiError(404, 'Mentor profile not found');
  }
  if (mentorProfile.campus !== menteeCampus) {
    throw new ApiError(403, 'Access denied: mentor belongs to a different campus');
  }
  if (mentorProfile.status !== 'approved') {
    throw new ApiError(400, 'Mentor is not approved for sessions yet');
  }
  if (mentorProfile.isPaused) {
    throw new ApiError(400, 'Mentor availability is currently paused');
  }
  if (mentorProfile.user.toString() === menteeId) {
    throw new ApiError(400, 'You cannot book a mentorship session with yourself');
  }

  const now = new Date();
  // Atomic single-document slot booking lock (prevents double-booking races)
  const lockedSlot = await MentorAvailability.findOneAndUpdate(
    {
      _id: input.availabilityId,
      mentorProfile: mentorProfile._id,
      campus: mentorProfile.campus,
      isActive: true,
      isBooked: false,
      startTime: { $gt: now },
    },
    { $set: { isBooked: true } },
    { returnDocument: 'after' }
  );

  if (!lockedSlot) {
    throw new ApiError(409, 'This availability slot is already booked or no longer open');
  }

  let session: IMentorshipSession;
  let usedPlusCredit = false;
  let membershipId: mongoose.Types.ObjectId | null = null;

  try {
    if (input.usePlusCredit) {
      const membership = await consumeSessionCreditAtomic(
        menteeId,
        null,
        `Session request credit reserved for "${input.topic}"`
      );
      usedPlusCredit = true;
      membershipId = membership._id;
    }

    session = await MentorshipSession.create({
      mentorProfile: mentorProfile._id,
      mentor: mentorProfile.user,
      mentee: new mongoose.Types.ObjectId(menteeId),
      availability: lockedSlot._id,
      campus: mentorProfile.campus,
      scheduledStart: lockedSlot.startTime,
      scheduledEnd: lockedSlot.endTime,
      category: input.category,
      topic: input.topic,
      notes: input.notes || '',
      status: 'requested',
      isPilotFree: !usedPlusCredit,
      sessionFee: 0,
      usedPlusCredit,
      membershipId,
    });

    lockedSlot.bookedBySession = session._id;
    await lockedSlot.save();
  } catch (err) {
    if (usedPlusCredit && membershipId) {
      await refundSessionCreditAtomic(
        membershipId,
        menteeId,
        menteeId,
        new mongoose.Types.ObjectId(),
        'Automatic rollback after failed session booking'
      );
    }
    await releaseSlot(lockedSlot._id);
    throw err;
  }

  const [mentorUser, menteeUser] = await Promise.all([
    User.findById(mentorProfile.user).select('name email').lean(),
    User.findById(menteeId).select('name').lean(),
  ]);

  if (mentorUser?.email) {
    sendMentorshipNotificationEmail(
      mentorUser.email,
      mentorUser.name || 'Mentor',
      'New mentorship session request',
      `${menteeUser?.name || 'A student'} requested a "${input.category}" session on "${input.topic}" for ${lockedSlot.startTime.toLocaleString('en-IN')}.`
    );
  }

  await safeNotify({
    recipientId: mentorProfile.user,
    campus: mentorProfile.campus,
    type: 'mentorship',
    title: 'New Mentorship Session Request',
    message: `${menteeUser?.name || 'A student'} requested a session on "${input.topic}".`,
    link: '/dashboard?tab=mentorship',
  });

  return session;
};

const sanitizeSessionContact = (sessionObj: Record<string, unknown>, shareMentorContact: boolean): Record<string, unknown> => {
  const isAcceptedOrDone = sessionObj.status === 'accepted' || sessionObj.status === 'completed';

  for (const key of ['mentor', 'mentee'] as const) {
    const participant = sessionObj[key];
    if (participant && typeof participant === 'object') {
      const p = { ...(participant as Record<string, unknown>) };
      const allowPhone = isAcceptedOrDone && p.showPhone !== false && (key !== 'mentor' || shareMentorContact);
      const allowEmail = isAcceptedOrDone && p.showEmail !== false && (key !== 'mentor' || shareMentorContact);
      if (!allowPhone) delete p.phone;
      if (!allowEmail) delete p.email;
      delete p.showPhone;
      delete p.showEmail;
      sessionObj[key] = p;
    }
  }
  return sessionObj;
};

export const getMySessions = async (userId: string): Promise<Record<string, unknown>[]> => {
  const sessions = await MentorshipSession.find({
    $or: [{ mentor: userId }, { mentee: userId }],
  })
    .sort({ createdAt: -1 })
    .populate('mentorProfile', 'categories shareContactOnAccept sessionDurationMinutes')
    .populate('mentor', 'name campus email phone showPhone showEmail')
    .populate('mentee', 'name campus email phone showPhone showEmail')
    .lean();

  return sessions.map((session) => {
    const profile = session.mentorProfile as unknown as { shareContactOnAccept?: boolean } | null;
    return sanitizeSessionContact(
      session as unknown as Record<string, unknown>,
      profile?.shareContactOnAccept !== false
    );
  });
};

export const getSessionById = async (
  sessionId: string,
  actorId: string,
  actorRole: string
): Promise<Record<string, unknown>> => {
  assertValidId(sessionId, 'session ID');

  const session = await MentorshipSession.findById(sessionId)
    .populate('mentorProfile', 'categories shareContactOnAccept sessionDurationMinutes')
    .populate('mentor', 'name campus email phone showPhone showEmail')
    .populate('mentee', 'name campus email phone showPhone showEmail')
    .lean();

  if (!session) {
    throw new ApiError(404, 'Mentorship session not found');
  }

  const mentorObj = session.mentor as unknown as { _id: mongoose.Types.ObjectId };
  const menteeObj = session.mentee as unknown as { _id: mongoose.Types.ObjectId };
  const isParticipant =
    mentorObj._id.toString() === actorId || menteeObj._id.toString() === actorId;

  if (!isParticipant && actorRole !== 'admin') {
    throw new ApiError(403, 'Access denied: you are not a participant in this session');
  }

  const profile = session.mentorProfile as unknown as { shareContactOnAccept?: boolean } | null;
  return sanitizeSessionContact(
    session as unknown as Record<string, unknown>,
    profile?.shareContactOnAccept !== false
  );
};

export const transitionSessionStatus = async (
  sessionId: string,
  actorId: string,
  actorRole: string,
  input: UpdateSessionStatusInput
): Promise<IMentorshipSession> => {
  assertValidId(sessionId, 'session ID');

  const session = await MentorshipSession.findById(sessionId);
  if (!session) {
    throw new ApiError(404, 'Mentorship session not found');
  }

  const isMentor = session.mentor.toString() === actorId;
  const isMentee = session.mentee.toString() === actorId;
  const isAdmin = actorRole === 'admin';

  if (!isMentor && !isMentee && !isAdmin) {
    throw new ApiError(403, 'Access denied: not authorized for this mentorship session');
  }

  switch (input.action) {
    case 'accept': {
      if (!isMentor) {
        throw new ApiError(403, 'Only the assigned mentor can accept this session');
      }
      if (session.status !== 'requested') {
        throw new ApiError(409, `Cannot accept a session in '${session.status}' state`);
      }
      session.status = 'accepted';
      if (input.meetingNote) session.meetingNote = input.meetingNote;
      await session.save();
      await safeNotify({
        recipientId: session.mentee,
        campus: session.campus,
        type: 'mentorship',
        title: 'Mentorship Session Accepted',
        message: `Your mentor accepted the session on "${session.topic}".`,
        link: '/dashboard?tab=mentorship',
      });
      return session;
    }

    case 'decline': {
      if (!isMentor) {
        throw new ApiError(403, 'Only the assigned mentor can decline this session');
      }
      if (session.status !== 'requested') {
        throw new ApiError(400, `Cannot decline a session in '${session.status}' state`);
      }
      session.status = 'declined';
      await session.save();
      await releaseSlot(session.availability);
      if (session.usedPlusCredit && session.membershipId) {
        await refundSessionCreditAtomic(
          session.membershipId,
          session.mentee.toString(),
          actorId,
          session._id,
          'Credit refunded on mentor decline'
        );
      }
      await safeNotify({
        recipientId: session.mentee,
        campus: session.campus,
        type: 'mentorship',
        title: 'Mentorship Session Declined',
        message: `Your mentorship session on "${session.topic}" was declined.${
          session.usedPlusCredit ? ' Your session credit has been refunded.' : ''
        }`,
        link: '/dashboard?tab=mentorship',
      });
      return session;
    }

    case 'cancel': {
      if (!isMentor && !isMentee && !isAdmin) {
        throw new ApiError(403, 'Not authorized to cancel this session');
      }
      if (session.status !== 'requested' && session.status !== 'accepted') {
        throw new ApiError(400, `Cannot cancel a session in '${session.status}' state`);
      }
      session.status = 'cancelled';
      await session.save();
      await releaseSlot(session.availability);
      if (session.usedPlusCredit && session.membershipId) {
        await refundSessionCreditAtomic(
          session.membershipId,
          session.mentee.toString(),
          actorId,
          session._id,
          'Credit refunded on session cancellation'
        );
      }
      return session;
    }

    case 'complete': {
      if (!isMentor && !isMentee) {
        throw new ApiError(403, 'Only participants can confirm session completion');
      }
      if (session.status !== 'accepted') {
        throw new ApiError(400, 'Session must be accepted before marking completion');
      }

      if (isMentor) session.confirmedCompletedByMentor = true;
      if (isMentee) session.confirmedCompletedByMentee = true;

      if (session.confirmedCompletedByMentor && session.confirmedCompletedByMentee) {
        session.status = 'completed';
        session.completedAt = new Date();
      }
      await session.save();

      if (session.status === 'completed') {
        await MentorProfile.findByIdAndUpdate(session.mentorProfile, {
          $inc: { completedSessions: 1 },
        });
      }

      return session;
    }

    case 'no_show': {
      if (!isMentor && !isMentee && !isAdmin) {
        throw new ApiError(403, 'Only session participants or admin can report a no-show');
      }
      if (session.status !== 'accepted') {
        throw new ApiError(400, 'Only accepted sessions can be marked no-show');
      }
      session.status = 'no_show';
      session.disputeReason = input.reason;
      session.disputeReportedBy = new mongoose.Types.ObjectId(actorId);
      session.disputeReportedAt = new Date();
      await session.save();
      return session;
    }

    case 'dispute': {
      if (!isMentor && !isMentee) {
        throw new ApiError(403, 'Only session participants can submit a report/dispute');
      }
      if (!['accepted', 'completed', 'no_show'].includes(session.status)) {
        throw new ApiError(400, `Cannot dispute a session in '${session.status}' state`);
      }
      session.status = 'disputed';
      session.disputeReason = input.reason;
      session.disputeReportedBy = new mongoose.Types.ObjectId(actorId);
      session.disputeReportedAt = new Date();
      await session.save();
      return session;
    }

    default:
      throw new ApiError(400, 'Unsupported session action');
  }
};

export const submitMentorReview = async (
  sessionId: string,
  menteeId: string,
  input: CreateMentorReviewInput
): Promise<IMentorReview> => {
  assertValidId(sessionId, 'session ID');

  const session = await MentorshipSession.findById(sessionId);
  if (!session) {
    throw new ApiError(404, 'Mentorship session not found');
  }
  if (session.mentee.toString() !== menteeId) {
    throw new ApiError(403, 'Only the mentee who attended the session can leave a review');
  }
  if (session.status !== 'completed') {
    throw new ApiError(400, 'Reviews can only be submitted after session completion');
  }
  if (session.isReviewed) {
    throw new ApiError(409, 'You have already reviewed this mentorship session');
  }

  const review = await MentorReview.create({
    session: session._id,
    mentorProfile: session.mentorProfile,
    mentor: session.mentor,
    mentee: session.mentee,
    campus: session.campus,
    rating: input.rating,
    comment: input.comment,
  });

  session.isReviewed = true;
  await session.save();

  const stats = await MentorReview.aggregate<{ avg: number; count: number }>([
    { $match: { mentorProfile: session.mentorProfile } },
    { $group: { _id: '$mentorProfile', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (stats.length > 0) {
    await MentorProfile.findByIdAndUpdate(session.mentorProfile, {
      $set: {
        averageRating: Number(stats[0].avg.toFixed(2)),
        reviewCount: stats[0].count,
      },
    });
  }

  return review;
};

/**
 * Admin moderation helpers
 */
export const getMentorsAdmin = async (
  status?: string,
  campus?: string
): Promise<IMentorProfile[]> => {
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (campus) filter.campus = campus;

  return MentorProfile.find(filter)
    .sort({ createdAt: -1 })
    .limit(60)
    .populate('user', 'name email campus course semester isActive isEmailVerified');
};

export const reviewMentorAdmin = async (
  mentorProfileId: string,
  adminId: string,
  input: AdminReviewMentorInput
): Promise<IMentorProfile> => {
  assertValidId(mentorProfileId, 'mentor profile ID');

  const profile = await MentorProfile.findById(mentorProfileId);
  if (!profile) {
    throw new ApiError(404, 'Mentor profile not found');
  }

  profile.status = input.status;
  if (input.moderationNote !== undefined) profile.moderationNote = input.moderationNote;
  profile.reviewedBy = new mongoose.Types.ObjectId(adminId);
  profile.reviewedAt = new Date();
  await profile.save();

  await User.findByIdAndUpdate(profile.user, {
    $set: { isMentorApproved: input.status === 'approved' },
  });

  await safeNotify({
    recipientId: profile.user,
    campus: profile.campus,
    type: 'mentorship',
    title:
      input.status === 'approved'
        ? 'Mentor Profile Approved'
        : 'Mentor Profile Update',
    message:
      input.status === 'approved'
        ? 'Your mentor application was approved. You can now add availability slots.'
        : `Your mentor profile status is now "${input.status}".`,
    link: '/dashboard?tab=mentorship',
  });

  await recordAdminAudit({
    actorId: adminId,
    campus: profile.campus,
    action: `mentor_profile_${input.status}`,
    targetModel: 'MentorProfile',
    targetId: profile._id,
    reason: input.moderationNote || `Mentor profile ${input.status}`,
  });

  return profile;
};

export const getSessionsAdmin = async (
  status?: string,
  campus?: string
): Promise<IMentorshipSession[]> => {
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (campus) filter.campus = campus;

  return MentorshipSession.find(filter)
    .sort({ createdAt: -1 })
    .limit(60)
    .populate('mentor', 'name email campus')
    .populate('mentee', 'name email campus');
};

export const resolveSessionDisputeAdmin = async (
  sessionId: string,
  adminId: string,
  outcome: 'resolved_completed' | 'resolved_cancelled',
  notes: string
): Promise<IMentorshipSession> => {
  assertValidId(sessionId, 'session ID');

  const session = await MentorshipSession.findById(sessionId);
  if (!session) {
    throw new ApiError(404, 'Mentorship session not found');
  }
  if (session.status !== 'disputed' && session.status !== 'no_show') {
    throw new ApiError(400, 'Only disputed or no-show sessions require admin resolution');
  }

  session.status = outcome === 'resolved_completed' ? 'completed' : 'cancelled';
  if (outcome === 'resolved_completed' && !session.completedAt) {
    session.completedAt = new Date();
  }
  session.disputeResolution = {
    resolvedBy: new mongoose.Types.ObjectId(adminId),
    outcome,
    notes,
    resolvedAt: new Date(),
  };

  await session.save();
  if (outcome === 'resolved_cancelled') {
    await releaseSlot(session.availability);
  }
  return session;
};

