import mongoose, { Document, Schema, Model } from 'mongoose';

export type ResourceReportReason =
  | 'copyright_infringement'
  | 'pirated_textbook'
  | 'confidential_exam'
  | 'inappropriate_content'
  | 'broken_or_spam';

export type ResourceReportStatus = 'pending' | 'taken_down' | 'dismissed';

export interface IResourceReport extends Document {
  _id: mongoose.Types.ObjectId;
  resource: mongoose.Types.ObjectId;
  reporter: mongoose.Types.ObjectId;
  campus: string;
  reason: ResourceReportReason;
  details: string;
  status: ResourceReportStatus;
  resolutionNote?: string;
  resolvedBy?: mongoose.Types.ObjectId | null;
  resolvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ResourceReportSchema = new Schema<IResourceReport>(
  {
    resource: {
      type: Schema.Types.ObjectId,
      ref: 'AcademicResource',
      required: true,
      index: true,
    },
    reporter: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    campus: {
      type: String,
      required: true,
      trim: true,
    },
    reason: {
      type: String,
      enum: [
        'copyright_infringement',
        'pirated_textbook',
        'confidential_exam',
        'inappropriate_content',
        'broken_or_spam',
      ],
      required: true,
    },
    details: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'taken_down', 'dismissed'],
      default: 'pending',
      index: true,
    },
    resolutionNote: {
      type: String,
      trim: true,
      maxlength: 400,
      default: '',
    },
    resolvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

ResourceReportSchema.index({ status: 1, createdAt: -1 });

const ResourceReport: Model<IResourceReport> =
  mongoose.models.ResourceReport ||
  mongoose.model<IResourceReport>('ResourceReport', ResourceReportSchema);

export default ResourceReport;

