import mongoose, { Document, Schema, Model } from 'mongoose';

export type MentorshipCategory =
  | 'academic guidance'
  | 'technical skills'
  | 'exam preparation'
  | 'campus experience'
  | 'career and project guidance';

export type MentorApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface IMentorProfile extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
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
  conductAcceptedAt: Date;
  moderationNote?: string;
  reviewedBy?: mongoose.Types.ObjectId | null;
  reviewedAt?: Date | null;
  completedSessions: number;
  averageRating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const MentorProfileSchema = new Schema<IMentorProfile>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    campus: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    categories: {
      type: [String],
      enum: [
        'academic guidance',
        'technical skills',
        'exam preparation',
        'campus experience',
        'career and project guidance',
      ],
      required: true,
      validate: [(arr: string[]) => arr.length >= 1, 'Select at least one mentorship category'],
    },
    expertise: {
      type: [String],
      default: [],
    },
    subjects: {
      type: [String],
      default: [],
    },
    bio: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
      maxlength: 800,
    },
    experienceSummary: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    sessionDurationMinutes: {
      type: Number,
      enum: [15, 30, 45, 60],
      default: 30,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended'],
      default: 'pending',
      index: true,
    },
    isPaused: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPilotFree: {
      type: Boolean,
      default: true,
    },
    shareContactOnAccept: {
      type: Boolean,
      default: true,
    },
    conductAcceptedAt: {
      type: Date,
      required: true,
    },
    moderationNote: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    completedSessions: {
      type: Number,
      default: 0,
      min: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

MentorProfileSchema.index({ campus: 1, status: 1, isPaused: 1 });
MentorProfileSchema.index({ categories: 1 });

const MentorProfile: Model<IMentorProfile> =
  mongoose.models.MentorProfile ||
  mongoose.model<IMentorProfile>('MentorProfile', MentorProfileSchema);

export default MentorProfile;

