export type MentorshipCategory =
  | 'academic guidance'
  | 'technical skills'
  | 'exam preparation'
  | 'campus experience'
  | 'career and project guidance';

export const MENTORSHIP_CATEGORIES: readonly MentorshipCategory[] = [
  'academic guidance',
  'technical skills',
  'exam preparation',
  'campus experience',
  'career and project guidance',
] as const;

export type MentorApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export type MentorshipSessionStatus =
  | 'requested'
  | 'accepted'
  | 'completed'
  | 'declined'
  | 'cancelled'
  | 'no_show'
  | 'disputed';

export type SessionAction =
  | 'accept'
  | 'decline'
  | 'cancel'
  | 'complete'
  | 'no_show'
  | 'dispute';

export interface MentorUserPublic {
  _id: string;
  id?: string;
  name: string;
  campus: string;
  school?: string;
  course?: string;
  semester?: string;
  batch?: string;
  specialization?: string;
  bio?: string;
  avatarUrl?: string;
}

export interface MentorProfile {
  _id: string;
  user: MentorUserPublic;
  campus: string;
  categories: MentorshipCategory[];
  expertise: string[];
  subjects: string[];
  bio: string;
  experienceSummary: string;
  sessionDurationMinutes: 15 | 30 | 45 | 60;
  status: MentorApprovalStatus;
  isPaused: boolean;
  isPilotFree: boolean;
  shareContactOnAccept: boolean;
  moderationNote?: string;
  completedSessions: number;
  averageRating: number;
  reviewCount: number;
  createdAt: string;
}

export interface MentorAvailabilitySlot {
  _id: string;
  mentorProfile: string;
  campus: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  isActive: boolean;
}

export interface MentorReviewItem {
  _id: string;
  rating: number;
  comment: string;
  mentee: { _id: string; name: string; campus: string };
  createdAt: string;
}

export interface SessionParticipant {
  _id: string;
  id?: string;
  name: string;
  campus: string;
  email?: string;
  phone?: string;
}

export interface MentorshipSession {
  _id: string;
  mentorProfile: string | { _id: string; categories: string[]; sessionDurationMinutes: number };
  mentor: SessionParticipant;
  mentee: SessionParticipant;
  availability: string;
  campus: string;
  scheduledStart: string;
  scheduledEnd: string;
  category: MentorshipCategory;
  topic: string;
  notes?: string;
  meetingNote?: string;
  status: MentorshipSessionStatus;
  isPilotFree: boolean;
  sessionFee: number;
  confirmedCompletedByMentor: boolean;
  confirmedCompletedByMentee: boolean;
  completedAt?: string | null;
  disputeReason?: string;
  disputeResolution?: {
    outcome?: string;
    notes?: string;
    resolvedAt?: string;
  };
  isReviewed: boolean;
  createdAt: string;
}

