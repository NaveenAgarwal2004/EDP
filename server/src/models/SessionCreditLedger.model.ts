import mongoose, { Document, Schema, Model } from 'mongoose';

export type CreditLedgerEntryType =
  | 'pilot_grant'
  | 'session_deduct'
  | 'session_refund'
  | 'admin_revoke'
  | 'expired';

export interface ISessionCreditLedger extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  membership: mongoose.Types.ObjectId;
  campus: string;
  delta: number;
  balanceAfter: number;
  entryType: CreditLedgerEntryType;
  referenceSession?: mongoose.Types.ObjectId | null;
  actor: mongoose.Types.ObjectId;
  note: string;
  createdAt: Date;
  updatedAt: Date;
}

const SessionCreditLedgerSchema = new Schema<ISessionCreditLedger>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    membership: {
      type: Schema.Types.ObjectId,
      ref: 'UserMembership',
      required: true,
      index: true,
    },
    campus: {
      type: String,
      required: true,
      trim: true,
    },
    delta: {
      type: Number,
      required: true,
    },
    balanceAfter: {
      type: Number,
      required: true,
      min: 0,
    },
    entryType: {
      type: String,
      enum: ['pilot_grant', 'session_deduct', 'session_refund', 'admin_revoke', 'expired'],
      required: true,
    },
    referenceSession: {
      type: Schema.Types.ObjectId,
      ref: 'MentorshipSession',
      default: null,
    },
    actor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

SessionCreditLedgerSchema.index({ user: 1, createdAt: -1 });

const SessionCreditLedger: Model<ISessionCreditLedger> =
  mongoose.models.SessionCreditLedger ||
  mongoose.model<ISessionCreditLedger>('SessionCreditLedger', SessionCreditLedgerSchema);

export default SessionCreditLedger;

