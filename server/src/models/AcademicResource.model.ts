import mongoose, { Document, Schema, Model } from 'mongoose';

export type ResourceCategory =
  | 'original notes'
  | 'study guides'
  | 'authorized practice questions'
  | 'programming examples'
  | 'roadmaps'
  | 'project resources'
  | 'references'
  | 'senior insights';

export type ResourceAccessLevel = 'free' | 'plus';
export type ResourceSourceType = 'pdf' | 'link';
export type ResourceSharingRights =
  | 'original_author'
  | 'cc_open'
  | 'institutional_permitted';
export type ResourceStatus = 'pending' | 'approved' | 'rejected' | 'taken_down';

export interface IAcademicResource extends Document {
  _id: mongoose.Types.ObjectId;
  uploader: mongoose.Types.ObjectId;
  campus: string;
  title: string;
  description: string;
  course: string;
  semester?: string;
  subject: string;
  category: ResourceCategory;
  accessLevel: ResourceAccessLevel;
  sourceType: ResourceSourceType;
  storagePublicId?: string;
  storageUrl?: string;
  externalUrl?: string;
  fileName?: string;
  fileSizeBytes?: number;
  attribution: string;
  sharingRights: ResourceSharingRights;
  copyrightConfirmedAt: Date;
  status: ResourceStatus;
  moderationNote?: string;
  takedownReason?: string;
  reviewedBy?: mongoose.Types.ObjectId | null;
  reviewedAt?: Date | null;
  viewCount: number;
  downloadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const AcademicResourceSchema = new Schema<IAcademicResource>(
  {
    uploader: {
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
      minlength: 3,
      maxlength: 180,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000,
    },
    course: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      maxlength: 40,
    },
    semester: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    category: {
      type: String,
      enum: [
        'original notes',
        'study guides',
        'authorized practice questions',
        'programming examples',
        'roadmaps',
        'project resources',
        'references',
        'senior insights',
      ],
      required: true,
      index: true,
    },
    accessLevel: {
      type: String,
      enum: ['free', 'plus'],
      default: 'free',
      index: true,
    },
    sourceType: {
      type: String,
      enum: ['pdf', 'link'],
      required: true,
    },
    // Protected references: never returned on unauthenticated/unauthorized queries
    storagePublicId: {
      type: String,
      select: false,
      default: '',
    },
    storageUrl: {
      type: String,
      select: false,
      default: '',
    },
    externalUrl: {
      type: String,
      select: false,
      default: '',
    },
    fileName: {
      type: String,
      trim: true,
      default: '',
    },
    fileSizeBytes: {
      type: Number,
      min: 0,
      default: 0,
    },
    attribution: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 160,
    },
    sharingRights: {
      type: String,
      enum: ['original_author', 'cc_open', 'institutional_permitted'],
      required: true,
    },
    copyrightConfirmedAt: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'taken_down'],
      default: 'pending',
      index: true,
    },
    moderationNote: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    takedownReason: {
      type: String,
      trim: true,
      maxlength: 500,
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
    viewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    downloadCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

AcademicResourceSchema.index({ campus: 1, status: 1, category: 1 });
AcademicResourceSchema.index({ campus: 1, course: 1, semester: 1, status: 1 });
AcademicResourceSchema.index({ title: 'text', description: 'text', subject: 'text', course: 'text' });

const AcademicResource: Model<IAcademicResource> =
  mongoose.models.AcademicResource ||
  mongoose.model<IAcademicResource>('AcademicResource', AcademicResourceSchema);

export default AcademicResource;

