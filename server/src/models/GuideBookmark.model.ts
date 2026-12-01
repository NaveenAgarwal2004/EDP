import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IGuideBookmark extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  article: mongoose.Types.ObjectId;
  campus: string;
  createdAt: Date;
  updatedAt: Date;
}

const GuideBookmarkSchema = new Schema<IGuideBookmark>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    article: {
      type: Schema.Types.ObjectId,
      ref: 'CampusGuideArticle',
      required: true,
      index: true,
    },
    campus: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

GuideBookmarkSchema.index({ user: 1, article: 1 }, { unique: true });

const GuideBookmark: Model<IGuideBookmark> =
  mongoose.models.GuideBookmark ||
  mongoose.model<IGuideBookmark>('GuideBookmark', GuideBookmarkSchema);

export default GuideBookmark;

