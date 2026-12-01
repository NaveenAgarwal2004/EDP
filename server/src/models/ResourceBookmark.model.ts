import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IResourceBookmark extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  resource: mongoose.Types.ObjectId;
  campus: string;
  createdAt: Date;
  updatedAt: Date;
}

const ResourceBookmarkSchema = new Schema<IResourceBookmark>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resource: {
      type: Schema.Types.ObjectId,
      ref: 'AcademicResource',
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

ResourceBookmarkSchema.index({ user: 1, resource: 1 }, { unique: true });

const ResourceBookmark: Model<IResourceBookmark> =
  mongoose.models.ResourceBookmark ||
  mongoose.model<IResourceBookmark>('ResourceBookmark', ResourceBookmarkSchema);

export default ResourceBookmark;

