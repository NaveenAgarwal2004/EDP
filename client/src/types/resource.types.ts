export const RESOURCE_CATEGORIES = [
  'original notes',
  'study guides',
  'authorized practice questions',
  'programming examples',
  'roadmaps',
  'project resources',
  'references',
  'senior insights',
] as const;

export type ResourceCategory = (typeof RESOURCE_CATEGORIES)[number];

export type ResourceAccessLevel = 'free' | 'plus';
export type ResourceSourceType = 'pdf' | 'link';
export type ResourceSharingRights =
  | 'original_author'
  | 'cc_open'
  | 'institutional_permitted';
export type ResourceStatus = 'pending' | 'approved' | 'rejected' | 'taken_down';

export type ResourceReportReason =
  | 'copyright_infringement'
  | 'pirated_textbook'
  | 'confidential_exam'
  | 'inappropriate_content'
  | 'broken_or_spam';

export interface AcademicResource {
  _id: string;
  uploader: {
    _id: string;
    id?: string;
    name: string;
    campus: string;
    school?: string;
    course?: string;
  };
  campus: string;
  title: string;
  description: string;
  course: string;
  semester?: string;
  subject: string;
  category: ResourceCategory;
  accessLevel: ResourceAccessLevel;
  sourceType: ResourceSourceType;
  fileName?: string;
  fileSizeBytes?: number;
  attribution: string;
  sharingRights: ResourceSharingRights;
  status: ResourceStatus;
  moderationNote?: string;
  takedownReason?: string;
  viewCount: number;
  downloadCount: number;
  createdAt: string;
}

export interface ResourceBookmarkItem {
  bookmarkId: string;
  savedAt: string;
  resource: AcademicResource;
}

export interface ResourceReportItem {
  _id: string;
  resource: {
    _id: string;
    title: string;
    course: string;
    subject: string;
    category: string;
    status: ResourceStatus;
    campus: string;
  };
  reporter: {
    _id: string;
    name: string;
    email: string;
    campus: string;
  };
  campus: string;
  reason: ResourceReportReason;
  details: string;
  status: 'pending' | 'taken_down' | 'dismissed';
  resolutionNote?: string;
  createdAt: string;
}

