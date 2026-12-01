import mongoose from 'mongoose';
import CampusGuideArticle, { type ICampusGuideArticle } from '../models/CampusGuideArticle.model';
import GuideBookmark from '../models/GuideBookmark.model';
import GuideFeedback, { type IGuideFeedback } from '../models/GuideFeedback.model';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';
import { recordAdminAudit } from './audit.service';
import type {
  AdminResolveGuideCorrectionInput,
  AdminReviewGuideInput,
  CreateCampusGuideInput,
  CreateGuideFeedbackInput,
} from '../schemas/campusGuide.schema';

const assertValidId = (id: string, label = 'guide ID'): void => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} format`);
  }
};

export const submitGuideArticle = async (
  userId: string,
  campus: string,
  role: string,
  input: CreateCampusGuideInput
): Promise<ICampusGuideArticle> => {
  if (input.guidanceType === 'official_policy' && role !== 'admin') {
    throw new ApiError(
      403,
      'Only campus administrators can publish Official University Policy guides'
    );
  }

  return CampusGuideArticle.create({
    author: new mongoose.Types.ObjectId(userId),
    campus,
    title: input.title,
    summary: input.summary,
    body: input.body,
    category: input.category,
    guidanceType: input.guidanceType,
    policySourceUrl: input.policySourceUrl || '',
    status: role === 'admin' ? 'approved' : 'pending',
    reviewedBy: role === 'admin' ? new mongoose.Types.ObjectId(userId) : null,
    reviewedAt: role === 'admin' ? new Date() : null,
  });
};

export const listApprovedGuides = async (options: {
  campus: string;
  category?: string;
  guidanceType?: string;
  q?: string;
  page?: number;
  limit?: number;
}): Promise<{
  items: ICampusGuideArticle[];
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
  };

  if (options.category) filter.category = options.category;
  if (options.guidanceType) filter.guidanceType = options.guidanceType;
  if (options.q && options.q.trim()) {
    const escaped = options.q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ title: regex }, { summary: regex }, { body: regex }];
  }

  const [items, total] = await Promise.all([
    CampusGuideArticle.find(filter)
      .sort({ guidanceType: -1, helpfulCount: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'name campus role'),
    CampusGuideArticle.countDocuments(filter),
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

export const getGuideDetail = async (
  guideId: string,
  viewer: { userId?: string; campus?: string; role?: string } = {}
): Promise<ICampusGuideArticle> => {
  assertValidId(guideId);

  const article = await CampusGuideArticle.findById(guideId).populate(
    'author',
    'name campus role school course'
  );
  if (!article) {
    throw new ApiError(404, 'Campus guide article not found');
  }

  const expectedCampus = viewer.campus || env.DEFAULT_CAMPUS_NAME;
  if (viewer.role !== 'admin' && article.campus !== expectedCampus) {
    throw new ApiError(403, 'Access denied: guide belongs to a different campus');
  }

  const isOwner = viewer.userId && article.author._id.toString() === viewer.userId;
  if (article.status !== 'approved' && !isOwner && viewer.role !== 'admin') {
    throw new ApiError(404, 'Campus guide article is pending approval or unavailable');
  }

  return article;
};

export const getMyGuides = async (userId: string): Promise<ICampusGuideArticle[]> => {
  return CampusGuideArticle.find({ author: userId }).sort({ createdAt: -1 });
};

export const toggleGuideBookmark = async (
  userId: string,
  campus: string,
  role: string,
  articleId: string
): Promise<{ saved: boolean; articleId: string }> => {
  assertValidId(articleId);

  const article = await CampusGuideArticle.findById(articleId).select('campus status').lean();
  if (!article || article.status === 'archived') {
    throw new ApiError(404, 'Campus guide article not found');
  }
  if (role !== 'admin' && article.campus !== campus) {
    throw new ApiError(403, 'Access denied: cannot bookmark guide from another campus');
  }

  const existing = await GuideBookmark.findOne({ user: userId, article: articleId });
  if (existing) {
    await existing.deleteOne();
    return { saved: false, articleId };
  }

  await GuideBookmark.create({
    user: new mongoose.Types.ObjectId(userId),
    article: new mongoose.Types.ObjectId(articleId),
    campus: article.campus,
  });
  return { saved: true, articleId };
};

export const getSavedGuides = async (
  userId: string,
  campus: string
): Promise<Record<string, unknown>[]> => {
  const bookmarks = await GuideBookmark.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate({
      path: 'article',
      match: { campus, status: 'approved' },
      populate: { path: 'author', select: 'name campus role' },
    })
    .lean();

  return bookmarks
    .filter((b) => Boolean(b.article))
    .map((b) => ({
      bookmarkId: b._id,
      savedAt: b.createdAt,
      article: b.article,
    }));
};

export const submitGuideFeedback = async (
  articleId: string,
  userId: string,
  campus: string,
  role: string,
  input: CreateGuideFeedbackInput
): Promise<{ feedback: IGuideFeedback; article: ICampusGuideArticle }> => {
  assertValidId(articleId);

  const article = await CampusGuideArticle.findById(articleId);
  if (!article || article.status !== 'approved') {
    throw new ApiError(404, 'Approved campus guide article not found');
  }
  if (role !== 'admin' && article.campus !== campus) {
    throw new ApiError(403, 'Access denied: cross-campus feedback not permitted');
  }

  if (input.feedbackType === 'helpful_vote') {
    const feedback = await GuideFeedback.findOneAndUpdate(
      {
        article: article._id,
        user: new mongoose.Types.ObjectId(userId),
        feedbackType: 'helpful_vote',
      },
      {
        $set: {
          campus: article.campus,
          isHelpful: Boolean(input.isHelpful),
        },
      },
      { upsert: true, returnDocument: 'after' }
    );

    const [helpfulCount, notHelpfulCount] = await Promise.all([
      GuideFeedback.countDocuments({
        article: article._id,
        feedbackType: 'helpful_vote',
        isHelpful: true,
      }),
      GuideFeedback.countDocuments({
        article: article._id,
        feedbackType: 'helpful_vote',
        isHelpful: false,
      }),
    ]);

    article.helpfulCount = helpfulCount;
    article.notHelpfulCount = notHelpfulCount;
    await article.save();

    return { feedback, article };
  }

  const correction = await GuideFeedback.create({
    article: article._id,
    user: new mongoose.Types.ObjectId(userId),
    campus: article.campus,
    feedbackType: 'correction',
    correctionNote: input.correctionNote,
    correctionStatus: 'pending',
  });

  return { feedback: correction, article };
};

export const getGuidesAdmin = async (
  status?: string,
  campus?: string
): Promise<ICampusGuideArticle[]> => {
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (campus) filter.campus = campus;

  return CampusGuideArticle.find(filter)
    .sort({ createdAt: -1 })
    .limit(60)
    .populate('author', 'name email campus role');
};

export const reviewGuideAdmin = async (
  articleId: string,
  adminId: string,
  input: AdminReviewGuideInput
): Promise<ICampusGuideArticle> => {
  assertValidId(articleId);

  const article = await CampusGuideArticle.findById(articleId);
  if (!article) {
    throw new ApiError(404, 'Campus guide article not found');
  }

  article.status = input.status;
  if (input.guidanceType) article.guidanceType = input.guidanceType;
  if (input.moderationNote !== undefined) article.moderationNote = input.moderationNote;
  article.reviewedBy = new mongoose.Types.ObjectId(adminId);
  article.reviewedAt = new Date();
  await article.save();

  await recordAdminAudit({
    actorId: adminId,
    campus: article.campus,
    action: `campus_guide_${input.status}`,
    targetModel: 'CampusGuideArticle',
    targetId: article._id,
    reason: input.moderationNote || `Guide marked ${input.status}`,
  });

  return article;
};

export const getGuideCorrectionsAdmin = async (status?: string): Promise<IGuideFeedback[]> => {
  const filter: Record<string, unknown> = { feedbackType: 'correction' };
  if (status) filter.correctionStatus = status;

  return GuideFeedback.find(filter)
    .sort({ createdAt: -1 })
    .limit(60)
    .populate('article', 'title category guidanceType campus')
    .populate('user', 'name email campus');
};

export const resolveGuideCorrectionAdmin = async (
  feedbackId: string,
  adminId: string,
  input: AdminResolveGuideCorrectionInput
): Promise<IGuideFeedback> => {
  assertValidId(feedbackId, 'feedback ID');

  const feedback = await GuideFeedback.findOne({ _id: feedbackId, feedbackType: 'correction' });
  if (!feedback) {
    throw new ApiError(404, 'Guide correction submission not found');
  }

  feedback.correctionStatus = input.status;
  feedback.resolutionNote = input.resolutionNote;
  feedback.resolvedBy = new mongoose.Types.ObjectId(adminId);
  feedback.resolvedAt = new Date();
  await feedback.save();

  if (input.status === 'applied' && input.updatedBody) {
    await CampusGuideArticle.findByIdAndUpdate(feedback.article, {
      $set: { body: input.updatedBody },
    });
  }

  await recordAdminAudit({
    actorId: adminId,
    campus: feedback.campus,
    action: `guide_correction_${input.status}`,
    targetModel: 'GuideFeedback',
    targetId: feedback._id,
    reason: input.resolutionNote,
  });

  return feedback;
};

