import mongoose, { Document, Schema, Model } from 'mongoose';

export type UserMembershipStatus = 'active' | 'expired' | 'revoked';

export interface IUserMembership extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  campus: string;
  planCode: 'campus_plus';
  status: UserMembershipStatus;
  startedAt: Date;
  expiresAt: Date;
  grantedBy: mongoose.Types.ObjectId;
  grantReason: string;
  creditsRemaining: number;
  creditsTotalGranted: number;
  revokedBy?: mongoose.Types.ObjectId | null;
  revokedAt?: Date | null;
  revokeReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserMembershipSchema = new Schema<IUserMembership>(
  {
    user: {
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
    planCode: {
      type: String,
      enum: ['campus_plus'],
      default: 'campus_plus',
    },
    status: {
      type: String,
      enum: ['active', 'expired', 'revoked'],
      default: 'active',
      index: true,
    },
    startedAt: {
      type: Date,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: true,
    },
    grantedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    grantReason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    creditsRemaining: {
      type: Number,
      required: true,
      min: 0,
    },
    creditsTotalGranted: {
      type: Number,
      required: true,
      min: 0,
    },
    revokedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    revokeReason: {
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

UserMembershipSchema.index({ user: 1, status: 1, expiresAt: 1 });
UserMembershipSchema.index({ campus: 1, status: 1 });

const UserMembership: Model<IUserMembership> =
  mongoose.models.UserMembership ||
  mongoose.model<IUserMembership>('UserMembership', UserMembershipSchema);

export default UserMembership;

