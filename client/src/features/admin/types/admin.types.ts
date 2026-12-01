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
