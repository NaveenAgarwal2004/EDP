import mongoose, { Document, Schema, Model } from 'mongoose';

export type CampusGuideCategory =
  | 'university orientation'
  | 'academic expectations'
  | 'semester preparation'
  | 'subject strategies'
  | 'clubs and societies'
  | 'campus facilities'
  | 'internship and placement prep'
  | 'senior experiences'
  | 'faqs';

export type GuidanceType = 'student_advice' | 'official_policy';
export type GuideArticleStatus = 'pending' | 'approved' | 'rejected' | 'archived';

export interface ICampusGuideArticle extends Document {
  _id: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  campus: string;
  title: string;
  summary: string;
  body: string;
  category: CampusGuideCategory;
  guidanceType: GuidanceType;
  policySourceUrl?: string;
  status: GuideArticleStatus;
  moderationNote?: string;
  reviewedBy?: mongoose.Types.ObjectId | null;
  reviewedAt?: Date | null;
  helpfulCount: number;
  notHelpfulCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const CampusGuideArticleSchema = new Schema<ICampusGuideArticle>(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    campus: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 180,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 300,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      minlength: 30,
      maxlength: 6000,
    },
    category: {
      type: String,
      enum: [
        'university orientation',
        'academic expectations',
        'semester preparation',
        'subject strategies',
        'clubs and societies',
        'campus facilities',
        'internship and placement prep',
        'senior experiences',
        'faqs',
      ],
      required: true,
      index: true,
    },
    guidanceType: {
      type: String,
      enum: ['student_advice', 'official_policy'],
      default: 'student_advice',
      index: true,
    },
    policySourceUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'archived'],
      default: 'pending',
      index: true,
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
    helpfulCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    notHelpfulCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

CampusGuideArticleSchema.index({ campus: 1, status: 1, category: 1 });
CampusGuideArticleSchema.index({ campus: 1, status: 1, guidanceType: 1 });
CampusGuideArticleSchema.index({ title: 'text', summary: 'text', body: 'text' });

const CampusGuideArticle: Model<ICampusGuideArticle> =
  mongoose.models.CampusGuideArticle ||
  mongoose.model<ICampusGuideArticle>('CampusGuideArticle', CampusGuideArticleSchema);

export default CampusGuideArticle;

