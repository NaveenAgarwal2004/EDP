import mongoose, { Document, Schema, Model } from 'mongoose';

export type RentalStatus =
  | 'requested'
  | 'accepted'
  | 'terms_agreed'
  | 'handover_confirmed'
  | 'active'
  | 'returned'
  | 'completed'
  | 'rejected'
  | 'cancelled'
  | 'overdue'
  | 'disputed';

export interface IDamageReport {
  reportedBy?: mongoose.Types.ObjectId;
  description?: string;
  photos?: string[];
  estimatedCost?: number;
  reportedAt?: Date;
}

export interface IDisputeResolution {
  resolvedBy?: mongoose.Types.ObjectId;
  outcome?: string;
  notes?: string;
  resolvedAt?: Date;
}

export interface IRentalTransaction extends Document {
  _id: mongoose.Types.ObjectId;
  listing: mongoose.Types.ObjectId;
  campus: string;
  owner: mongoose.Types.ObjectId;
  borrower: mongoose.Types.ObjectId;
  startDate: Date;
  endDate: Date;
  rentalAmount: number;
  rentalRatePeriod: 'semester' | 'month' | 'week';
  status: RentalStatus;
  proposedTerms: string;
  agreedTerms: string;
  termsAgreedByOwner: boolean;
  termsAgreedByBorrower: boolean;
  handoverConfirmedByOwner: boolean;
  handoverConfirmedByBorrower: boolean;
  handoverConditionNotes?: string;
  handoverPhotos: string[];
  handedOverAt?: Date | null;
  returnInitiatedByBorrower: boolean;
  returnConfirmedByOwner: boolean;
  returnConditionNotes?: string;
  returnPhotos: string[];
  returnedAt?: Date | null;
  completedAt?: Date | null;
  dueReminderSentAt?: Date | null;
  overdueReminderSentAt?: Date | null;
  damageReport?: IDamageReport;
  disputeResolution?: IDisputeResolution;
  createdAt: Date;
  updatedAt: Date;
}

const RentalTransactionSchema = new Schema<IRentalTransaction>(
  {
    listing: {
      type: Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
      index: true,
    },
    campus: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    borrower: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    rentalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    rentalRatePeriod: {
      type: String,
      enum: ['semester', 'month', 'week'],
      default: 'semester',
    },
    status: {
      type: String,
      enum: [
        'requested',
        'accepted',
        'terms_agreed',
        'handover_confirmed',
        'active',
        'returned',
        'completed',
        'rejected',
        'cancelled',
        'overdue',
        'disputed',
      ],
      default: 'requested',
      index: true,
    },
    proposedTerms: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    agreedTerms: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    termsAgreedByOwner: { type: Boolean, default: false },
    termsAgreedByBorrower: { type: Boolean, default: false },
    handoverConfirmedByOwner: { type: Boolean, default: false },
    handoverConfirmedByBorrower: { type: Boolean, default: false },
    handoverConditionNotes: { type: String, trim: true, maxlength: 500, default: '' },
    handoverPhotos: { type: [String], default: [] },
    handedOverAt: { type: Date, default: null },
    returnInitiatedByBorrower: { type: Boolean, default: false },
    returnConfirmedByOwner: { type: Boolean, default: false },
    returnConditionNotes: { type: String, trim: true, maxlength: 500, default: '' },
    returnPhotos: { type: [String], default: [] },
    returnedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    dueReminderSentAt: { type: Date, default: null },
    overdueReminderSentAt: { type: Date, default: null },
    damageReport: {
      reportedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      description: { type: String, trim: true, maxlength: 600 },
      photos: { type: [String], default: [] },
      estimatedCost: { type: Number, min: 0 },
      reportedAt: { type: Date },
    },
    disputeResolution: {
      resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      outcome: { type: String, trim: true },
      notes: { type: String, trim: true, maxlength: 600 },
      resolvedAt: { type: Date },
    },
  },
  {
    timestamps: true,
  }
);

RentalTransactionSchema.index({ listing: 1, status: 1, startDate: 1, endDate: 1 });
RentalTransactionSchema.index({ owner: 1, createdAt: -1 });
RentalTransactionSchema.index({ borrower: 1, createdAt: -1 });
RentalTransactionSchema.index({ campus: 1, status: 1 });

const RentalTransaction: Model<IRentalTransaction> =
  mongoose.models.RentalTransaction ||
  mongoose.model<IRentalTransaction>('RentalTransaction', RentalTransactionSchema);

export default RentalTransaction;

