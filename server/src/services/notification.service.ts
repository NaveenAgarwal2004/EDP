import mongoose from 'mongoose';
import Notification, { type INotification, type NotificationType } from '../models/Notification.model';
import { ApiError } from '../utils/ApiError';

export interface CreateNotificationInput {
  recipientId: mongoose.Types.ObjectId | string;
  campus: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string;
}

export const createNotification = async (
  input: CreateNotificationInput
): Promise<INotification> => {
  return Notification.create({
    recipient: input.recipientId,
    campus: input.campus,
    type: input.type,
    title: input.title.slice(0, 140),
    message: input.message.slice(0, 400),
    link: input.link || '/dashboard?tab=notifications',
  });
};

export const safeNotify = async (input: CreateNotificationInput): Promise<void> => {
  try {
    await createNotification(input);
  } catch {
    // Notifications must never break primary transactional workflows
  }
};

export const getMyNotifications = async (
  userId: string,
  options: { page?: number; limit?: number; unreadOnly?: boolean } = {}
) => {
  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(options.limit) || 20));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { recipient: userId };
  if (options.unreadOnly) {
    filter.isRead = false;
  }

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: userId, isRead: false }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    items,
    unreadCount,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
};

export const markNotificationRead = async (
  notificationId: string,
  userId: string
): Promise<INotification> => {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) {
    throw new ApiError(400, 'Invalid notification ID format');
  }

  const notif = await Notification.findById(notificationId);
  if (!notif) {
    throw new ApiError(404, 'Notification not found');
  }

  if (notif.recipient.toString() !== userId) {
    throw new ApiError(403, 'Access denied: cannot modify another user notification');
  }

  if (!notif.isRead) {
    notif.isRead = true;
    notif.readAt = new Date();
    await notif.save();
  }

  return notif;
};

export const markAllNotificationsRead = async (userId: string) => {
  const result = await Notification.updateMany(
    { recipient: userId, isRead: false },
    { $set: { isRead: true, readAt: new Date() } }
  );
  return { modifiedCount: result.modifiedCount };
};

