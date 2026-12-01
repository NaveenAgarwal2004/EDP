import mongoose from 'mongoose';
import DemandPost from '../models/DemandPost.model';
import Listing from '../models/Listing.model';
import { ApiError } from '../utils/ApiError';
import { env } from '../config/env';

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'edition',
  'book',
  'textbook',
  'introduction',
  'fundamentals',
  'concepts',
  'of',
  'in',
  'to',
  'a',
]);

const tokenizeTitle = (text?: string): string[] => {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word));
};

const normalizeCode = (code?: string): string =>
  (code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

export interface MatchedListingItem {
  listing: Record<string, unknown>;
  matchScore: number;
  matchReasons: string[];
}

/**
 * Deterministic Demand Board -> Active Listing matching (zero AI dependency).
 */
export const getDemandMatches = async (
  demandId: string,
  viewerCampus?: string,
  viewerRole?: string
): Promise<MatchedListingItem[]> => {
  if (!mongoose.Types.ObjectId.isValid(demandId)) {
    throw new ApiError(400, 'Invalid demand request ID format');
  }

  const demand = await DemandPost.findOne({ _id: demandId, isDeleted: false }).lean();
  if (!demand) {
    throw new ApiError(404, 'Demand request not found');
  }

  const expectedCampus = viewerCampus || env.DEFAULT_CAMPUS_NAME;
  if (viewerRole !== 'admin' && demand.campus !== expectedCampus) {
    throw new ApiError(403, 'Access denied: demand belongs to a different campus');
  }

  const candidates = await Listing.find({
    campus: demand.campus,
    status: 'active',
    isDeleted: false,
  })
    .populate('lister', 'name campus')
    .limit(80)
    .lean();

  const demandCode = normalizeCode(demand.courseCode);
  const demandTokens = new Set(tokenizeTitle(demand.bookTitle));

  const scored: MatchedListingItem[] = [];

  for (const item of candidates) {
    let score = 0;
    const reasons: string[] = [];

    const listingCode = normalizeCode(item.courseCode);
    if (demandCode && listingCode) {
      if (listingCode === demandCode) {
        score += 50;
        reasons.push('Exact course code match');
      } else if (
        listingCode.startsWith(demandCode.slice(0, 2)) &&
        demandCode.slice(0, 2).length >= 2
      ) {
        score += 18;
        reasons.push('Same subject stream');
      }
    }

    if (demand.semester && item.semester && demand.semester === item.semester) {
      score += 12;
      reasons.push('Same semester');
    }

    const titleTokens = tokenizeTitle(item.title);
    const sharedTokens = titleTokens.filter((token) => demandTokens.has(token));
    if (sharedTokens.length > 0) {
      score += Math.min(45, sharedTokens.length * 15);
      reasons.push('Matching title keywords');
    }

    if (item.type === 'donate') {
      score += 15;
      reasons.push('Free donation');
    } else if (demand.maxBudget && item.price <= demand.maxBudget) {
      score += 15;
      reasons.push('Within your budget');
    }

    if (score >= 25) {
      scored.push({
        listing: item as unknown as Record<string, unknown>,
        matchScore: score,
        matchReasons: reasons,
      });
    }
  }

  scored.sort((a, b) => b.matchScore - a.matchScore);
  return scored.slice(0, 6);
};

/**
 * Deterministic similar listing recommendations on a listing detail page.
 */
export const getListingRecommendations = async (
  listingId: string,
  viewerCampus?: string,
  viewerRole?: string
): Promise<Record<string, unknown>[]> => {
  if (!mongoose.Types.ObjectId.isValid(listingId)) {
    throw new ApiError(400, 'Invalid listing ID format');
  }

  const base = await Listing.findOne({ _id: listingId, isDeleted: false }).lean();
  if (!base) {
    throw new ApiError(404, 'Listing not found');
  }

  const expectedCampus = viewerCampus || env.DEFAULT_CAMPUS_NAME;
  if (viewerRole !== 'admin' && base.campus !== expectedCampus) {
    throw new ApiError(403, 'Access denied: listing belongs to a different campus');
  }

  const candidates = await Listing.find({
    _id: { $ne: base._id },
    campus: base.campus,
    status: 'active',
    isDeleted: false,
  })
    .populate('lister', 'name campus')
    .limit(60)
    .lean();

  const baseCode = normalizeCode(base.courseCode);
  const baseTokens = new Set(tokenizeTitle(base.title));

  const ranked = candidates
    .map((candidate) => {
      let score = 0;
      const candCode = normalizeCode(candidate.courseCode);
      if (baseCode && candCode && baseCode === candCode) {
        score += 45;
      } else if (baseCode && candCode && baseCode.slice(0, 2) === candCode.slice(0, 2)) {
        score += 18;
      }
      if (base.semester && candidate.semester && base.semester === candidate.semester) {
        score += 15;
      }
      const candTokens = tokenizeTitle(candidate.title);
      score += candTokens.filter((t) => baseTokens.has(t)).length * 14;
      if (candidate.author.toLowerCase() === base.author.toLowerCase()) {
        score += 10;
      }
      return { candidate, score };
    })
    .filter((entry) => entry.score >= 14)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((entry) => entry.candidate as unknown as Record<string, unknown>);

  return ranked;
};

