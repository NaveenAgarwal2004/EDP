import mongoose, { Document, Schema, Model } from 'mongoose';

export type GuideFeedbackType = 'helpful_vote' | 'correction';
export type GuideCorrectionStatus = 'pending' | 'applied' | 'dismissed';

export interface IGuideFeedback extends Document {
  _id: mongoose.Types.ObjectId;
  article: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  campus: string;
  feedbackType: GuideFeedbackType;
  isHelpful?: boolean;
  correctionNote?: string;
  correctionStatus: GuideCorrectionStatus;
  resolutionNote?: string;
  resolvedBy?: mongoose.Types.ObjectId | null;
  resolvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const GuideFeedbackSchema = new Schema<IGuideFeedback>(
  {
    article: {
      type: Schema.Types.ObjectId,
      ref: 'CampusGuideArticle',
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
    },
    feedbackType: {
      type: String,
      enum: ['helpful_vote', 'correction'],
      required: true,
    },
    isHelpful: {
      type: Boolean,
    },
    correctionNote: {
      type: String,
      trim: true,
      maxlength: 600,
    },
    correctionStatus: {
      type: String,
      enum: ['pending', 'applied', 'dismissed'],
      default: 'pending',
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

GuideFeedbackSchema.index(
  { article: 1, user: 1, feedbackType: 1 },
  {
    unique: true,
    partialFilterExpression: { feedbackType: 'helpful_vote' },
  }
);
GuideFeedbackSchema.index({ feedbackType: 1, correctionStatus: 1, createdAt: -1 });

const GuideFeedback: Model<IGuideFeedback> =
  mongoose.models.GuideFeedback ||
  mongoose.model<IGuideFeedback>('GuideFeedback', GuideFeedbackSchema);

export default GuideFeedback;

