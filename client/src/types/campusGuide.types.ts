export const CAMPUS_GUIDE_CATEGORIES = [
  'university orientation',
  'academic expectations',
  'semester preparation',
  'subject strategies',
  'clubs and societies',
  'campus facilities',
  'internship and placement prep',
  'senior experiences',
  'faqs',
] as const;

export type CampusGuideCategory = (typeof CAMPUS_GUIDE_CATEGORIES)[number];
export type GuidanceType = 'student_advice' | 'official_policy';
export type GuideArticleStatus = 'pending' | 'approved' | 'rejected' | 'archived';

export interface CampusGuideArticle {
  _id: string;
  author: {
    _id: string;
    name: string;
    campus: string;
    role: 'student' | 'admin';
    school?: string;
    course?: string;
  };
  campus: string;
  title: string;
  summary: string;
  body: string;
  category: CampusGuideCategory;
  guidanceType: GuidanceType;
  policySourceUrl?: string;
  status: GuideArticleStatus;
  moderationNote?: string;
  helpfulCount: number;
  notHelpfulCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface GuideBookmarkItem {
  bookmarkId: string;
  savedAt: string;
  article: CampusGuideArticle;
}

export interface GuideCorrectionItem {
  _id: string;
  article: {
    _id: string;
    title: string;
    category: CampusGuideCategory;
    guidanceType: GuidanceType;
    campus: string;
  };
  user: {
    _id: string;
    name: string;
    email: string;
    campus: string;
  };
  correctionNote: string;
  correctionStatus: 'pending' | 'applied' | 'dismissed';
  resolutionNote?: string;
  createdAt: string;
}

