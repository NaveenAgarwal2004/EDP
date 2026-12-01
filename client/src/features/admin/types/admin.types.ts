import type { UserRole } from '@/types/user.types';
import type { ListingStatus, BookCondition, ListingType } from '@/types/listing.types';
import type { DemandStatus } from '@/types/demand.types';

export interface AdminUser {
  id?: string;
  _id: string;
  name: string;
  email: string;
  phone?: string;
  campus: string;
  section?: string;
  role: UserRole;
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface AdminListing {
  id?: string;
  _id: string;
  title: string;
  author: string;
  price: number;
  condition: BookCondition;
  type: ListingType;
  campus: string;
  courseCode?: string;
  semester?: string;
  status: ListingStatus;
  isDeleted: boolean;
  lister: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
  };
  createdAt: string;
}

export interface AdminDemand {
  id?: string;
  _id: string;
  bookTitle: string;
  courseCode?: string;
  semester?: string;
  maxBudget?: number | null;
  status: DemandStatus;
  isDeleted: boolean;
  campus: string;
  requester: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
}

export type ReportReason =
  | 'Inappropriate content'
  | 'Wrong price / scam'
  | 'Fake book / copyright'
  | 'Already sold'
  | 'Other';

export interface AdminAuditEntry {
  _id: string;
  actor?: {
    _id: string;
    name: string;
    email: string;
    campus: string;
  };
  campus: string;
  action: string;
  targetModel: string;
  targetId: string;
  reason: string;
  createdAt: string;
}

export interface AdminAnalyticsData {
  scope: string;
  metrics: {
    totalUsers: number;
    activeListings: number;
    donatedListings: number;
    openDemands: number;
    confirmedExchanges: number;
    verifiedStudentSavingsInr: number;
    totalRentals: number;
    disputedRentals: number;
    pendingListingReports: number;
    approvedMentors: number;
    pendingMentors: number;
    totalSessions: number;
    approvedResources: number;
    pendingResources: number;
    pendingResourceReports: number;
    approvedGuides: number;
    pendingGuides: number;
    activePlusMemberships: number;
    totalModerationQueue: number;
  };
}

export type ReportStatus = 'pending' | 'resolved' | 'dismissed';

export interface AdminReport {
  id?: string;
  _id: string;
  listing: {
    _id: string;
    title: string;
    price: number;
    images?: string[];
    campus: string;
    status: ListingStatus;
    isDeleted: boolean;
  };
  reporter: {
    _id: string;
    name: string;
    email: string;
    campus: string;
  };
  reason: ReportReason;
  details?: string;
  status: ReportStatus;
  resolvedBy?: {
    _id: string;
    name: string;
    email: string;
  } | null;
  resolvedAt?: string | null;
  createdAt: string;
}
