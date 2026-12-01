import mongoose, { Document, Schema, Model } from 'mongoose';

export type DemandStatus = 'open' | 'fulfilled' | 'expired';

export interface IDemandPost extends Document {
  _id: mongoose.Types.ObjectId;
  requester: mongoose.Types.ObjectId;
  campus: string;
  bookTitle: string;
  courseCode?: string;
  semester?: string;
  maxBudget?: number | null;
  status: DemandStatus;
  isDeleted: boolean;
  deletedAt?: Date | null;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DemandPostSchema = new Schema<IDemandPost>(
  {
    requester: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requester is required'],
      index: true,
    },
    campus: {
      type: String,
      required: [true, 'Campus is required'],
      trim: true,
      index: true,
    },
    bookTitle: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
    },
    courseCode: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    semester: {
      type: String,
      trim: true,
      default: '',
    },
    maxBudget: {
      type: Number,
      default: null,
      min: [0, 'Budget cannot be negative'],
    },
    status: {
      type: String,
      enum: ['open', 'fulfilled', 'expired'],
      default: 'open',
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30-day auto expiry per PRD
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index per RULES.md and ARCHITECTURE.md specifications
DemandPostSchema.index({ campus: 1, status: 1, isDeleted: 1 });

const DemandPost: Model<IDemandPost> =
  mongoose.models.DemandPost || mongoose.model<IDemandPost>('DemandPost', DemandPostSchema);

export default DemandPost;
