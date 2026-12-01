import mongoose, { Document, Schema, Model } from 'mongoose';

export type PlanCode = 'free' | 'campus_plus';

export interface IMembershipPlan extends Document {
  _id: mongoose.Types.ObjectId;
  code: PlanCode;
  name: string;
  illustrativeMonthlyInr: number;
  isIllustrativeHypothesis: boolean;
  durationDays: number;
  sessionCreditsPerCycle: number;
  curatedResourcesAccess: boolean;
  features: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MembershipPlanSchema = new Schema<IMembershipPlan>(
  {
    code: {
      type: String,
      enum: ['free', 'campus_plus'],
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    illustrativeMonthlyInr: {
      type: Number,
      required: true,
      min: 0,
    },
    isIllustrativeHypothesis: {
      type: Boolean,
      default: true,
    },
    durationDays: {
      type: Number,
      required: true,
      min: 1,
    },
    sessionCreditsPerCycle: {
      type: Number,
      required: true,
      min: 0,
    },
    curatedResourcesAccess: {
      type: Boolean,
      default: false,
    },
    features: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const MembershipPlan: Model<IMembershipPlan> =
  mongoose.models.MembershipPlan ||
  mongoose.model<IMembershipPlan>('MembershipPlan', MembershipPlanSchema);

export default MembershipPlan;

