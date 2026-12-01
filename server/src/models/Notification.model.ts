import mongoose, { Document, Schema } from 'mongoose';

export type NotificationType =
  | 'rental'
  | 'exchange'
  | 'mentorship'
  | 'resource'
  | 'campus_guide'
  | 'membership'
  | 'system';

export interface INotification extends Document {
  recipient: mongoose.Types.ObjectId;
  campus: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  readAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    recipient: {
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
    type: {
      type: String,
      enum: ['rental', 'exchange', 'mentorship', 'resource', 'campus_guide', 'membership', 'system'],
      default: 'system',
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    link: {
      type: String,
      trim: true,
      default: '/dashboard',
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

NotificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

export default mongoose.model<INotification>('Notification', NotificationSchema);

