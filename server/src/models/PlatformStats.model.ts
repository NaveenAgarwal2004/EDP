import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IPlatformStats extends Document {
  totalUsers: number;
  totalListings: number;
  totalExchanges: number;
  estimatedSavings: number;
  updatedAt: Date;
}

const PlatformStatsSchema = new Schema<IPlatformStats>(
  {
    totalUsers: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalListings: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalExchanges: {
      type: Number,
      default: 0,
      min: 0,
    },
    estimatedSavings: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

const PlatformStats: Model<IPlatformStats> =
  mongoose.models.PlatformStats ||
  mongoose.model<IPlatformStats>('PlatformStats', PlatformStatsSchema);

export default PlatformStats;
