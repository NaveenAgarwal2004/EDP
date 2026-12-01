import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IMentorAvailability extends Document {
  _id: mongoose.Types.ObjectId;
  mentorProfile: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  campus: string;
  startTime: Date;
  endTime: Date;
  isBooked: boolean;
  bookedBySession?: mongoose.Types.ObjectId | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MentorAvailabilitySchema = new Schema<IMentorAvailability>(
  {
    mentorProfile: {
      type: Schema.Types.ObjectId,
      ref: 'MentorProfile',
      required: true,
      index: true,
    },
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
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    isBooked: {
      type: Boolean,
      default: false,
      index: true,
    },
    bookedBySession: {
      type: Schema.Types.ObjectId,
      ref: 'MentorshipSession',
      default: null,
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

MentorAvailabilitySchema.index({ mentorProfile: 1, isBooked: 1, isActive: 1, startTime: 1 });

const MentorAvailability: Model<IMentorAvailability> =
  mongoose.models.MentorAvailability ||
  mongoose.model<IMentorAvailability>('MentorAvailability', MentorAvailabilitySchema);

export default MentorAvailability;

