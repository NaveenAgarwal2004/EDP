import type { Request, Response } from 'express';
import { apiResponse } from '../utils/apiResponse';
import {
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notification.service';

export const getMyNotificationsHandler = async (req: Request, res: Response): Promise<void> => {
  const data = await getMyNotifications(req.user!.userId, {
    page: req.query.page ? Number(req.query.page) : 1,
    limit: req.query.limit ? Number(req.query.limit) : 20,
    unreadOnly: req.query.unreadOnly === 'true',
  });
  res.status(200).json(apiResponse(true, 'Notifications fetched successfully', data));
};

export const markNotificationReadHandler = async (req: Request, res: Response): Promise<void> => {
  const notif = await markNotificationRead(String(req.params.id), req.user!.userId);
  res.status(200).json(apiResponse(true, 'Notification marked as read', notif));
};

export const markAllNotificationsReadHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  const result = await markAllNotificationsRead(req.user!.userId);
  res.status(200).json(apiResponse(true, 'All notifications marked as read', result));
};

