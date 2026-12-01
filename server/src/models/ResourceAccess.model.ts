import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IResourceAccess extends Document {
  _id: mongoose.Types.ObjectId;
  resource: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  campus: string;
  accessType: 'view' | 'download';
  granted: boolean;
  reason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ResourceAccessSchema = new Schema<IResourceAccess>(
  {
    resource: {
      type: Schema.Types.ObjectId,
      ref: 'AcademicResource',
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
    accessType: {
      type: String,
      enum: ['view', 'download'],
      default: 'download',
    },
    granted: {
      type: Boolean,
      required: true,
    },
    reason: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

ResourceAccessSchema.index({ resource: 1, user: 1, createdAt: -1 });

const ResourceAccess: Model<IResourceAccess> =
  mongoose.models.ResourceAccess ||
  mongoose.model<IResourceAccess>('ResourceAccess', ResourceAccessSchema);

export default ResourceAccess;

