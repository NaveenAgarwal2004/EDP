import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IMentorReview extends Document {
  _id: mongoose.Types.ObjectId;
  session: mongoose.Types.ObjectId;
  mentorProfile: mongoose.Types.ObjectId;
  mentor: mongoose.Types.ObjectId;
  mentee: mongoose.Types.ObjectId;
  campus: string;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

const MentorReviewSchema = new Schema<IMentorReview>(
  {
    session: {
      type: Schema.Types.ObjectId,
      ref: 'MentorshipSession',
      required: true,
      unique: true,
    },
    mentorProfile: {
      type: Schema.Types.ObjectId,
      ref: 'MentorProfile',
      required: true,
      index: true,
    },
    mentor: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mentee: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    campus: {
      type: String,
      required: true,
      trim: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 600,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

MentorReviewSchema.index({ mentorProfile: 1, createdAt: -1 });

const MentorReview: Model<IMentorReview> =
  mongoose.models.MentorReview ||
  mongoose.model<IMentorReview>('MentorReview', MentorReviewSchema);

export default MentorReview;

