import mongoose, { Document, Schema, Model } from 'mongoose';
import type { MentorshipCategory } from './MentorProfile.model';

export type MentorshipSessionStatus =
  | 'requested'
  | 'accepted'
  | 'completed'
  | 'declined'
  | 'cancelled'
  | 'no_show'
  | 'disputed';

export interface IMentorshipSession extends Document {
  _id: mongoose.Types.ObjectId;
  mentorProfile: mongoose.Types.ObjectId;
  mentor: mongoose.Types.ObjectId;
  mentee: mongoose.Types.ObjectId;
  availability: mongoose.Types.ObjectId;
  campus: string;
  scheduledStart: Date;
  scheduledEnd: Date;
  category: MentorshipCategory;
  topic: string;
  notes?: string;
  meetingNote?: string;
  status: MentorshipSessionStatus;
  isPilotFree: boolean;
  sessionFee: number;
  usedPlusCredit: boolean;
  membershipId?: mongoose.Types.ObjectId | null;
  confirmedCompletedByMentor: boolean;
  confirmedCompletedByMentee: boolean;
  completedAt?: Date | null;
  disputeReason?: string;
  disputeReportedBy?: mongoose.Types.ObjectId | null;
  disputeReportedAt?: Date | null;
  disputeResolution?: {
    resolvedBy?: mongoose.Types.ObjectId;
    outcome?: string;
    notes?: string;
    resolvedAt?: Date;
  };
  isReviewed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MentorshipSessionSchema = new Schema<IMentorshipSession>(
  {
    mentorProfile: {
      type: Schema.Types.ObjectId,
      ref: 'MentorProfile',
      required: true,
      index: true,
    },
    mentor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    mentee: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    availability: {
      type: Schema.Types.ObjectId,
      ref: 'MentorAvailability',
      required: true,
      index: true,
    },
    campus: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    scheduledStart: {
      type: Date,
      required: true,
    },
    scheduledEnd: {
      type: Date,
      required: true,
    },
    category: {
      type: String,
      enum: [
        'academic guidance',
        'technical skills',
        'exam preparation',
        'campus experience',
        'career and project guidance',
      ],
      required: true,
    },
    topic: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 200,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    meetingNote: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    status: {
      type: String,
      enum: [
        'requested',
        'accepted',
        'completed',
        'declined',
        'cancelled',
        'no_show',
        'disputed',
      ],
      default: 'requested',
      index: true,
    },
    isPilotFree: {
      type: Boolean,
      default: true,
    },
    sessionFee: {
      type: Number,
      default: 0,
      min: 0,
    },
    usedPlusCredit: {
      type: Boolean,
      default: false,
    },
    membershipId: {
      type: Schema.Types.ObjectId,
      ref: 'UserMembership',
      default: null,
    },
    confirmedCompletedByMentor: {
      type: Boolean,
      default: false,
    },
    confirmedCompletedByMentee: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    disputeReason: {
      type: String,
      trim: true,
      maxlength: 600,
    },
    disputeReportedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    disputeReportedAt: {
      type: Date,
      default: null,
    },
    disputeResolution: {
      resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      outcome: { type: String, trim: true },
      notes: { type: String, trim: true, maxlength: 600 },
      resolvedAt: { type: Date },
    },
    isReviewed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

MentorshipSessionSchema.index({ mentor: 1, createdAt: -1 });
MentorshipSessionSchema.index({ mentee: 1, createdAt: -1 });
MentorshipSessionSchema.index({ campus: 1, status: 1 });

const MentorshipSession: Model<IMentorshipSession> =
  mongoose.models.MentorshipSession ||
  mongoose.model<IMentorshipSession>('MentorshipSession', MentorshipSessionSchema);

export default MentorshipSession;

