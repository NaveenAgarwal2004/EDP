import mongoose, { Document, Schema, Model } from 'mongoose';

export type ReportReason =
  | 'Inappropriate content'
  | 'Wrong price / scam'
  | 'Fake book / copyright'
  | 'Already sold'
  | 'Other';

export type ReportStatus = 'pending' | 'resolved' | 'dismissed';

export interface IReport extends Document {
  _id: mongoose.Types.ObjectId;
  listing: mongoose.Types.ObjectId;
  reporter: mongoose.Types.ObjectId;
  reason: ReportReason;
  details?: string;
  status: ReportStatus;
  resolvedBy?: mongoose.Types.ObjectId | null;
  resolvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<IReport>(
  {
    listing: {
      type: Schema.Types.ObjectId,
      ref: 'Listing',
      required: [true, 'Listing reference is required'],
      index: true,
    },
    reporter: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reporter reference is required'],
      index: true,
    },
    reason: {
      type: String,
      enum: [
        'Inappropriate content',
        'Wrong price / scam',
        'Fake book / copyright',
        'Already sold',
        'Other',
      ],
      required: [true, 'Report reason is required'],
    },
    details: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'resolved', 'dismissed'],
      default: 'pending',
      index: true,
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

ReportSchema.index({ status: 1, createdAt: -1 });

const Report: Model<IReport> =
  mongoose.models.Report || mongoose.model<IReport>('Report', ReportSchema);

export default Report;
