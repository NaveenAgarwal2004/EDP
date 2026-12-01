import mongoose from 'mongoose';
import User from '../models/User.model';
import MembershipPlan, { type IMembershipPlan } from '../models/MembershipPlan.model';
import UserMembership, { type IUserMembership } from '../models/UserMembership.model';
import SessionCreditLedger, {
  type ISessionCreditLedger,
} from '../models/SessionCreditLedger.model';
import AdminAuditLog, { type IAdminAuditLog } from '../models/AdminAuditLog.model';
import { ApiError } from '../utils/ApiError';
import { safeNotify } from './notification.service';
import type {
  GrantPilotMembershipInput,
  RevokeMembershipInput,
} from '../schemas/subscription.schema';

const assertValidId = (id: string, label = 'membership ID'): void => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} format`);
  }
};

export const ensureDefaultPlans = async (): Promise<void> => {
  await Promise.all([
    MembershipPlan.findOneAndUpdate(
      { code: 'free' },
      {
        $setOnInsert: {
          code: 'free',
          name: 'Campus Free',
          illustrativeMonthlyInr: 0,
          isIllustrativeHypothesis: false,
          durationDays: 3650,
          sessionCreditsPerCycle: 0,
          curatedResourcesAccess: false,
          features: [
            'Buy, sell, rent & donate textbooks (always free)',
            'Student Demand Board & matching suggestions',
            'Basic approved academic resources',
            'Senior mentor discovery & free pilot sessions',
            'General Campus Guide access',
          ],
          isActive: true,
        },
      },
      { upsert: true, returnDocument: 'after' }
    ),
    MembershipPlan.findOneAndUpdate(
      { code: 'campus_plus' },
      {
        $setOnInsert: {
          code: 'campus_plus',
          name: 'Campus Plus (Pilot)',
          illustrativeMonthlyInr: 49,
          isIllustrativeHypothesis: true,
          durationDays: 30,
          sessionCreditsPerCycle: 2,
          curatedResourcesAccess: true,
          features: [
            'All Campus Free features included',
            'Limited 1-to-1 mentorship session credits (2 credits / 30-day cycle)',
            'Access to curated Campus Plus academic resources & guides',
            'Priority peer-led preparation packs (pilot-only, no real payment charged)',
          ],
          isActive: true,
        },
      },
      { upsert: true, returnDocument: 'after' }
    ),
  ]);
};

export const getMembershipPlans = async (): Promise<IMembershipPlan[]> => {
  await ensureDefaultPlans();
  return MembershipPlan.find({ isActive: true }).sort({ illustrativeMonthlyInr: 1 });
};

/**
 * Expire any memberships past their expiresAt deadline and log expired remaining credits.
 */
export const expireStaleMembershipsForUser = async (userId: string): Promise<void> => {
  const now = new Date();
  const stale = await UserMembership.find({
    user: userId,
    status: 'active',
    expiresAt: { $lte: now },
  });

  for (const membership of stale) {
    const expiredDoc = await UserMembership.findOneAndUpdate(
      { _id: membership._id, status: 'active', expiresAt: { $lte: now } },
      { $set: { status: 'expired', creditsRemaining: 0 } },
      { returnDocument: 'before' }
    );

    if (expiredDoc && expiredDoc.creditsRemaining > 0) {
      await SessionCreditLedger.create({
        user: expiredDoc.user,
        membership: expiredDoc._id,
        campus: expiredDoc.campus,
        delta: -expiredDoc.creditsRemaining,
        balanceAfter: 0,
        entryType: 'expired',
        actor: expiredDoc.user,
        note: 'Pilot membership expired cleanly',
      });
    }
  }
};

export const hasActivePlusMembership = async (
  userId: string
): Promise<IUserMembership | null> => {
  await expireStaleMembershipsForUser(userId);
  return UserMembership.findOne({
    user: userId,
    status: 'active',
    expiresAt: { $gt: new Date() },
  }).sort({ expiresAt: -1 });
};

export const getMyMembershipSummary = async (
  userId: string
): Promise<{
  hasActivePlus: boolean;
  activeMembership: IUserMembership | null;
  creditsRemaining: number;
  ledger: ISessionCreditLedger[];
  isPilotNoPayment: boolean;
}> => {
  const activeMembership = await hasActivePlusMembership(userId);
  const ledger = await SessionCreditLedger.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(30);

  return {
    hasActivePlus: Boolean(activeMembership),
    activeMembership,
    creditsRemaining: activeMembership ? activeMembership.creditsRemaining : 0,
    ledger,
    isPilotNoPayment: true,
  };
};

/**
 * Atomically deduct 1 session credit from an active, non-expired Campus Plus membership.
 */
export const consumeSessionCreditAtomic = async (
  userId: string,
  sessionId?: mongoose.Types.ObjectId | null,
  note = 'Mentorship session credit redeemed'
): Promise<IUserMembership> => {
  await expireStaleMembershipsForUser(userId);

  const updated = await UserMembership.findOneAndUpdate(
    {
      user: userId,
      status: 'active',
      expiresAt: { $gt: new Date() },
      creditsRemaining: { $gte: 1 },
    },
    { $inc: { creditsRemaining: -1 } },
    { returnDocument: 'after' }
  );

  if (!updated) {
    throw new ApiError(
      403,
      'Active Campus Plus membership with at least 1 remaining credit is required'
    );
  }

  await SessionCreditLedger.create({
    user: updated.user,
    membership: updated._id,
    campus: updated.campus,
    delta: -1,
    balanceAfter: updated.creditsRemaining,
    entryType: 'session_deduct',
    referenceSession: sessionId || null,
    actor: updated.user,
    note,
  });

  return updated;
};

/**
 * Atomically refund 1 session credit when a credit-backed session is declined or cancelled.
 */
export const refundSessionCreditAtomic = async (
  membershipId: mongoose.Types.ObjectId,
  userId: string,
  actorId: string,
  sessionId: mongoose.Types.ObjectId,
  note = 'Credit refunded after session cancellation or decline'
): Promise<void> => {
  const updated = await UserMembership.findOneAndUpdate(
    {
      _id: membershipId,
      user: userId,
      status: 'active',
      expiresAt: { $gt: new Date() },
    },
    { $inc: { creditsRemaining: 1 } },
    { returnDocument: 'after' }
  );

  if (!updated) return;

  await SessionCreditLedger.create({
    user: updated.user,
    membership: updated._id,
    campus: updated.campus,
    delta: 1,
    balanceAfter: updated.creditsRemaining,
    entryType: 'session_refund',
    referenceSession: sessionId,
    actor: new mongoose.Types.ObjectId(actorId),
    note,
  });
};

/**
 * Admin: grant time-limited Campus Plus pilot access with immutable audit & credit ledger records.
 */
export const grantPilotMembershipAdmin = async (
  adminId: string,
  input: GrantPilotMembershipInput
): Promise<IUserMembership> => {
  await ensureDefaultPlans();

  const targetUser = await User.findOne({
    email: input.email.toLowerCase().trim(),
    isDeleted: false,
    isActive: true,
  }).select('_id campus email isEmailVerified name');

  if (!targetUser) {
    throw new ApiError(404, 'Active student account not found for that email');
  }
  if (!targetUser.isEmailVerified) {
    throw new ApiError(400, 'Student must verify their campus email before receiving pilot access');
  }

  // Expire any prior active grant before issuing a new cycle
  await UserMembership.updateMany(
    { user: targetUser._id, status: 'active' },
    { $set: { status: 'expired' } }
  );

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + input.durationDays * 24 * 60 * 60 * 1000);

  const membership = await UserMembership.create({
    user: targetUser._id,
    campus: targetUser.campus,
    planCode: 'campus_plus',
    status: 'active',
    startedAt,
    expiresAt,
    grantedBy: new mongoose.Types.ObjectId(adminId),
    grantReason: input.reason,
    creditsRemaining: input.credits,
    creditsTotalGranted: input.credits,
  });

  if (input.credits > 0) {
    await SessionCreditLedger.create({
      user: targetUser._id,
      membership: membership._id,
      campus: targetUser.campus,
      delta: input.credits,
      balanceAfter: input.credits,
      entryType: 'pilot_grant',
      actor: new mongoose.Types.ObjectId(adminId),
      note: input.reason,
    });
  }

  await AdminAuditLog.create({
    actor: new mongoose.Types.ObjectId(adminId),
    campus: targetUser.campus,
    action: 'grant_pilot_membership',
    targetModel: 'UserMembership',
    targetId: membership._id,
    reason: input.reason,
    details: {
      recipientEmail: targetUser.email,
      durationDays: input.durationDays,
      credits: input.credits,
      expiresAt: expiresAt.toISOString(),
    },
  });

  await safeNotify({
    recipientId: targetUser._id,
    campus: targetUser.campus,
    type: 'membership',
    title: 'Campus Plus Pilot Activated',
    message: `You have received ${input.durationDays} days of Campus Plus Pilot access with ${input.credits} mentorship session credits.`,
    link: '/campus-plus',
  });

  return membership;
};

/**
 * Admin: revoke an active pilot membership immediately and log audit trail.
 */
export const revokeMembershipAdmin = async (
  membershipId: string,
  adminId: string,
  input: RevokeMembershipInput
): Promise<IUserMembership> => {
  assertValidId(membershipId);

  const membership = await UserMembership.findById(membershipId);
  if (!membership) {
    throw new ApiError(404, 'Membership record not found');
  }
  if (membership.status !== 'active') {
    throw new ApiError(400, `Cannot revoke membership in '${membership.status}' state`);
  }

  const prevCredits = membership.creditsRemaining;
  membership.status = 'revoked';
  membership.creditsRemaining = 0;
  membership.revokedBy = new mongoose.Types.ObjectId(adminId);
  membership.revokedAt = new Date();
  membership.revokeReason = input.reason;
  await membership.save();

  if (prevCredits > 0) {
    await SessionCreditLedger.create({
      user: membership.user,
      membership: membership._id,
      campus: membership.campus,
      delta: -prevCredits,
      balanceAfter: 0,
      entryType: 'admin_revoke',
      actor: new mongoose.Types.ObjectId(adminId),
      note: input.reason,
    });
  }

  await AdminAuditLog.create({
    actor: new mongoose.Types.ObjectId(adminId),
    campus: membership.campus,
    action: 'revoke_membership',
    targetModel: 'UserMembership',
    targetId: membership._id,
    reason: input.reason,
    details: { previousCreditsRemaining: prevCredits },
  });

  await safeNotify({
    recipientId: membership.user,
    campus: membership.campus,
    type: 'membership',
    title: 'Campus Plus Pilot Ended',
    message: `Your Campus Plus pilot membership was revoked: ${input.reason}`,
    link: '/campus-plus',
  });

  return membership;
};

export const getSubscriptionsAdmin = async (
  campus?: string
): Promise<{
  memberships: IUserMembership[];
  auditLogs: IAdminAuditLog[];
}> => {
  const filter: Record<string, unknown> = {};
  if (campus) filter.campus = campus;

  const [memberships, auditLogs] = await Promise.all([
    UserMembership.find(filter)
      .sort({ createdAt: -1 })
      .limit(60)
      .populate('user', 'name email campus')
      .populate('grantedBy', 'name email'),
    AdminAuditLog.find({
      action: { $in: ['grant_pilot_membership', 'revoke_membership'] },
      ...(campus ? { campus } : {}),
    })
      .sort({ createdAt: -1 })
      .limit(40)
      .populate('actor', 'name email'),
  ]);

  return { memberships, auditLogs };
};

